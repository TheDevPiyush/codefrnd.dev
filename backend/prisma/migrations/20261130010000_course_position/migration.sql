-- Courses get a catalog order of their own, set by staff. Existing ones keep the order learners
-- saw until now: oldest first.
ALTER TABLE "Course" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;

UPDATE "Course"
SET "position" = ordered.rank * 10
FROM (SELECT "id", ROW_NUMBER() OVER (ORDER BY "createdAt", "id") AS rank FROM "Course") AS ordered
WHERE "Course"."id" = ordered."id";
