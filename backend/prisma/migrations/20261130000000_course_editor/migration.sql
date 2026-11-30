-- Lessons without an exercise get a code editor beside them, unless the course turns it off.
ALTER TABLE "Course" ADD COLUMN "editor" BOOLEAN NOT NULL DEFAULT true;
