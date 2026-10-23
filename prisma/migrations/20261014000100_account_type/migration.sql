-- Preserve existing USER accounts as school accounts while adding a distinct
-- persisted type for student logins.
CREATE TYPE "AccountType" AS ENUM ('SCHOOL', 'STUDENT');
ALTER TABLE "User" ADD COLUMN "accountType" "AccountType" NOT NULL DEFAULT 'SCHOOL';
