import { z } from "zod";
import { LAB_LIMIT_CEILING, LAB_LIMITS } from "../lab";
import { LANGUAGE_IDS } from "../languages";
import { INTEGRATION_SCOPES } from "../permissions";
import { TIERS } from "../plans";
import { DIFFICULTIES, OUTPUT_COMPARES, PROBLEM_KINDS } from "../practice";
import { FilePathSchema } from "./common";

export const CONTENT_STATUSES = ["draft", "published", "archived"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];
export const CONTENT_SOURCES = ["manual", "integration"] as const;
export type ContentSource = (typeof CONTENT_SOURCES)[number];
export const VALIDATION_STATUSES = ["pending", "passed", "failed"] as const;
export type ValidationStatus = (typeof VALIDATION_STATUSES)[number];

export const SlugSchema = z
  .string()
  .min(3)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, digits and single hyphens");

const FilesSchema = z
  .array(
    z.object({
      path: FilePathSchema,
      content: z.string().max(LAB_LIMITS.maxFileBytes),
    }),
  )
  .min(1)
  .max(10)
  .refine((files) => new Set(files.map((f) => f.path)).size === files.length, {
    message: "File paths must be unique",
  });

const ProblemLanguageSchema = z
  .object({
    language: z.enum(LANGUAGE_IDS),
    entryPath: FilePathSchema.describe(
      "The file that runs. Must be among both the starter and the solution files.",
    ),
    starterFiles: FilesSchema.describe("What the learner starts with."),
    solutionFiles: FilesSchema.describe(
      "A correct reference solution. Validation runs it on every test; learners never see it.",
    ),
  })
  .superRefine((lang, ctx) => {
    for (const key of ["starterFiles", "solutionFiles"] as const) {
      if (!lang[key].some((f) => f.path === lang.entryPath)) {
        ctx.addIssue({ code: "custom", path: [key], message: `Must include ${lang.entryPath}` });
      }
    }
  });

const ProblemTestSchema = z.object({
  input: z
    .string()
    .max(LAB_LIMITS.maxStdinBytes)
    .describe("Given to the program on stdin. For SQL, statements run after setupSql."),
  expected: z
    .string()
    .max(LAB_LIMITS.maxStdinBytes)
    .optional()
    .describe("Expected stdout. Leave out to have validation fill it from the reference solution."),
  sample: z
    .boolean()
    .optional()
    .describe("Samples are shown with the statement as examples; the rest are hidden tests."),
  explanation: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .describe("Shown under a sample, explaining its output."),
});

/**
 * Everything that makes up a problem, as staff and integrations write it. GET returns the same
 * shape under `input`, so a client can read a problem, change it and send it back.
 */
export const ProblemInputSchema = z.object({
  kind: z
    .enum(PROBLEM_KINDS)
    .describe("puzzle: logic and patterns. drill: DSA or SQL. exercise: the end of a lesson."),
  title: z.string().trim().min(3).max(120),
  statement: z
    .string()
    .trim()
    .min(1)
    .max(20_000)
    .describe("Markdown (GitHub flavoured). Raw HTML is not rendered."),
  difficulty: z.enum(DIFFICULTIES),
  access: z
    .enum(TIERS)
    .optional()
    .describe(
      "Who can open it: free, zs (Zero to Syntax) or ss (Syntax to Server), each including the ones before. Puzzles and drills only; an exercise follows its lesson. Leave out to keep the current one (free when new).",
    ),
  tags: z.array(z.string().trim().min(1).max(32)).max(10).optional(),
  hints: z
    .array(z.string().trim().min(1).max(1000))
    .max(5)
    .optional()
    .describe("Revealed one at a time, gentlest first. Markdown."),
  compare: z
    .enum(OUTPUT_COMPARES)
    .optional()
    .describe(
      "exact (default): line by line, ignoring trailing spaces. tokens: any whitespace. rows_ordered / rows_unordered: SQL result rows.",
    ),
  timeLimitMs: z
    .number()
    .int()
    .min(500)
    .max(LAB_LIMIT_CEILING.runTimeoutMs)
    .nullable()
    .optional()
    .describe("CPU time per test. Leave out for the default."),
  memoryMb: z.number().int().min(64).max(LAB_LIMIT_CEILING.memoryMb).nullable().optional(),
  setupSql: z
    .string()
    .max(100_000)
    .nullable()
    .optional()
    .describe("SQL problems: schema and seed data, run before each test."),
  languages: z
    .array(ProblemLanguageSchema)
    .min(1)
    .refine((langs) => new Set(langs.map((l) => l.language)).size === langs.length, {
      message: "Each language can appear once",
    }),
  tests: z
    .array(ProblemTestSchema)
    .min(1)
    .max(50)
    .refine((tests) => tests.some((t) => t.sample), {
      message: "Mark at least one test as a sample",
    }),
});
export type ProblemInput = z.output<typeof ProblemInputSchema>;

/** A partial update. `slug` renames the problem. */
export const ProblemPatchSchema = ProblemInputSchema.partial().extend({
  slug: SlugSchema.optional(),
});

export const ContentStatusChangeSchema = z.object({ status: z.enum(CONTENT_STATUSES) });

/** One status for many items at once. Each still goes through its own save path. */
export const ContentBulkStatusSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(500),
  status: z.enum(CONTENT_STATUSES),
});

export const ContentProblemsQuerySchema = z.object({
  status: z.enum(CONTENT_STATUSES).optional(),
  kind: z.enum(PROBLEM_KINDS).optional(),
  source: z.enum(CONTENT_SOURCES).optional(),
  /** true lists only deleted problems (the trash). */
  deleted: z.stringbool().optional(),
  q: z.string().trim().max(100).optional(),
  /** Only problems solvable in this language. */
  language: z.enum(LANGUAGE_IDS).optional(),
  /** true lists only exercises no lesson uses yet. */
  unlinked: z.stringbool().optional(),
  cursor: z.string().max(64).optional(),
});

export const CourseInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  summary: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .describe("One or two sentences shown in the course catalog."),
  description: z
    .string()
    .trim()
    .min(1)
    .max(20_000)
    .describe("Markdown, shown on the course page: what learners will be able to do after it."),
  language: z.enum(LANGUAGE_IDS).describe("The language the lessons and exercises use."),
  level: z.enum(DIFFICULTIES).describe("easy: beginner, medium: intermediate, hard: advanced."),
  access: z
    .enum(TIERS)
    .optional()
    .describe(
      "Who can open its lessons: free, zs (Zero to Syntax) or ss (Syntax to Server), each including the ones before. Leave out to keep the current one (free when new).",
    ),
  freeLessons: z
    .number()
    .int()
    .min(0)
    .max(1000)
    .optional()
    .describe(
      "How many of its first lessons everyone can open, as a preview. Leave out to keep the current number (0 when new).",
    ),
  editor: z
    .boolean()
    .optional()
    .describe(
      "Show a code editor beside lessons that have no exercise. Turn it off for courses followed on the learner's own computer, like backend courses. Leave out to keep the current setting (on when new).",
    ),
});
export type CourseInput = z.output<typeof CourseInputSchema>;
export const CoursePatchSchema = CourseInputSchema.partial().extend({
  slug: SlugSchema.optional(),
});

export const LessonInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  section: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .describe(
      "The section (chapter) title. Consecutive lessons with the same section are grouped.",
    ),
  position: z.number().int().min(0).max(10_000).describe("Order within the course, lowest first."),
  body: z
    .string()
    .trim()
    .min(1)
    .max(50_000)
    .describe("The lesson, in Markdown (GitHub flavoured). Raw HTML is not rendered."),
  estimatedMinutes: z.number().int().min(1).max(180),
  code: z
    .string()
    .max(LAB_LIMITS.maxFileBytes)
    .nullable()
    .optional()
    .describe("What the editor beside the lesson starts with. Used when there is no exercise."),
  exercise: SlugSchema.nullable()
    .optional()
    .describe(
      "Slug of a problem of kind exercise, in the course's language. Solving it completes the lesson.",
    ),
});
export type LessonInput = z.output<typeof LessonInputSchema>;

/** Every lesson of a course that isn't in the trash, in their new order. */
export const LessonOrderSchema = z.object({
  lessons: z.array(z.string().min(1).max(64)).min(1).max(1000),
});
/**
 * Some courses in their new catalog order. They swap places among the positions they already hold,
 * so courses left out (drafts, other levels) keep theirs.
 */
export const CourseOrderSchema = z.object({
  courses: z.array(z.string().min(1).max(64)).min(1).max(1000),
});
export const LessonPatchSchema = LessonInputSchema.partial().extend({
  slug: SlugSchema.optional(),
});

export const ContentCoursesQuerySchema = ContentProblemsQuerySchema.omit({
  kind: true,
  language: true,
  unlinked: true,
});

export const CreateIntegrationSchema = z.object({
  name: z.string().trim().min(1).max(60),
  scopes: z.array(z.enum(INTEGRATION_SCOPES)).min(1),
  /** Null keeps the key valid until it is revoked. */
  expiresInDays: z.number().int().min(1).max(365).nullable(),
});

export const UpdateIntegrationSchema = z.object({
  scopes: z.array(z.enum(INTEGRATION_SCOPES)).min(1).optional(),
  /** Revoking is permanent: make a new key to restore access. */
  revoked: z.literal(true).optional(),
});
