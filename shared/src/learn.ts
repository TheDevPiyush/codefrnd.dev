import type { LanguageId } from "./languages";
import type { Tier } from "./plans";
import type { Difficulty, ProblemView } from "./practice";

/** A course in the catalog, with how far the learner has got. */
export interface CourseSummary {
  slug: string;
  title: string;
  summary: string;
  language: LanguageId;
  level: Difficulty;
  access: Tier;
  /** The learner's tier doesn't include it (its free lessons still open). */
  locked: boolean;
  lessonCount: number;
  completedCount: number;
  estimatedMinutes: number;
  /** The first lesson not completed yet, or null when the course is done. */
  nextLesson: { slug: string; title: string } | null;
  /** When the learner last completed one of its lessons. */
  lastStudiedAt: string | null;
}

export interface LessonOutlineItem {
  slug: string;
  title: string;
  estimatedMinutes: number;
  hasExercise: boolean;
  completed: boolean;
  /** Needs a higher tier than the learner's. */
  locked: boolean;
  /** One of a paid course's free lessons. */
  preview: boolean;
}

export interface CourseOutline extends CourseSummary {
  /** Markdown. */
  description: string;
  sections: { title: string; lessons: LessonOutlineItem[] }[];
}

export interface LessonView {
  slug: string;
  title: string;
  section: string;
  /** Markdown, rendered without raw HTML. */
  body: string;
  estimatedMinutes: number;
  completed: boolean;
  /** `editor` false: the course is read and followed on the learner's own computer. */
  course: { slug: string; title: string; language: LanguageId; editor: boolean };
  /** 1-based, among the course's lessons. */
  number: number;
  lessonCount: number;
  previous: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
  /** The editor's starting code when there's no exercise. */
  code: string | null;
  /** Solving it completes the lesson. */
  exercise: ProblemView | null;
}
