BEGIN;

-- Course assignments, events and mentorships reference the existing user ID.
UPDATE "User" SET "role" = 'ADMIN' WHERE "role" = 'INSTRUCTOR';
ALTER TABLE "User" ADD CONSTRAINT "User_no_retired_instructor_role"
  CHECK ("role" <> 'INSTRUCTOR');

COMMIT;
