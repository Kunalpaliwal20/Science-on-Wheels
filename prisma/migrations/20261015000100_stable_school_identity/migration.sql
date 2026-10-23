CREATE TABLE "School" (
  "id" TEXT NOT NULL, "identityKey" TEXT NOT NULL, "udiseCode" TEXT, "name" TEXT NOT NULL,
  "district" TEXT, "state" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "School_identityKey_key" ON "School"("identityKey");
CREATE UNIQUE INDEX "School_udiseCode_key" ON "School"("udiseCode");
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "schoolId" TEXT;
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "schoolId" TEXT;
ALTER TABLE "Participant" ADD COLUMN IF NOT EXISTS "schoolId" TEXT;
ALTER TABLE "Feedback" ADD COLUMN IF NOT EXISTS "schoolId" TEXT;
ALTER TABLE "LearningAssignment" ADD COLUMN IF NOT EXISTS "schoolId" TEXT;

-- Existing rows are grouped by immutable UDISE when present, otherwise by the
-- normalized legacy school/location tuple. Ambiguous legacy rows are bounded
-- to that tuple and should be reviewed where UDISE was never recorded.
INSERT INTO "School" ("id", "identityKey", "udiseCode", "name", "district", "state", "updatedAt")
SELECT 'school_' || md5(k), k, MAX(code), MAX(name), MAX(district), MAX(state), CURRENT_TIMESTAMP
FROM (
 SELECT CASE WHEN NULLIF(lower(trim("udiseCode")), '') IS NOT NULL THEN 'udise:' || lower(trim("udiseCode")) ELSE 'school:' || lower(trim("schoolName")) || '|' || lower(trim(COALESCE("district",''))) || '|' || lower(trim(COALESCE("state",''))) END k, "udiseCode" code, "schoolName" name, "district", "state" FROM "User" WHERE "schoolName" IS NOT NULL
 UNION ALL SELECT 'school:' || lower(trim("schoolName")) || '|' || lower(trim(COALESCE("district",''))) || '|' || lower(trim(COALESCE("state",''))), NULL, "schoolName", "district", "state" FROM "Event"
) x GROUP BY k;
UPDATE "User" u SET "schoolId"=s."id" FROM "School" s WHERE s."identityKey"=CASE WHEN NULLIF(lower(trim(u."udiseCode")), '') IS NOT NULL THEN 'udise:' || lower(trim(u."udiseCode")) ELSE 'school:' || lower(trim(u."schoolName")) || '|' || lower(trim(COALESCE(u."district",''))) || '|' || lower(trim(COALESCE(u."state",''))) END;
UPDATE "Event" e SET "schoolId"=u."schoolId" FROM "User" u WHERE e."schoolId" IS NULL AND lower(trim(u."schoolName"))=lower(trim(e."schoolName")) AND lower(trim(COALESCE(u."district",'')))=lower(trim(COALESCE(e."district",''))) AND lower(trim(COALESCE(u."state",'')))=lower(trim(COALESCE(e."state",'')));
UPDATE "Event" e SET "schoolId"=s."id" FROM "School" s WHERE e."schoolId" IS NULL AND s."identityKey"='school:' || lower(trim(e."schoolName")) || '|' || lower(trim(COALESCE(e."district",''))) || '|' || lower(trim(COALESCE(e."state",'')));
UPDATE "Participant" p SET "schoolId"=u."schoolId" FROM "User" u WHERE p."ownerId"=u."id";
UPDATE "Feedback" f SET "schoolId"=u."schoolId" FROM "User" u WHERE f."userId"=u."id";
UPDATE "LearningAssignment" a SET "schoolId"=e."schoolId" FROM "Event" e WHERE a."eventId"=e."id";
ALTER TABLE "User" ADD CONSTRAINT "User_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Event" ADD CONSTRAINT "Event_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Participant" ADD CONSTRAINT "Participant_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LearningAssignment" ADD CONSTRAINT "LearningAssignment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
