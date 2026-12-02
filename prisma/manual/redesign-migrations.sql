-- Dashboard redesign: all 11 new migrations in one file, for the Supabase SQL editor.
-- Safe to run more than once: everything uses IF NOT EXISTS, and the foreign keys are added only when missing.
-- Only adds tables, columns and indexes. Nothing is dropped and no existing rows change.
-- Runs in a single transaction: if any statement fails, nothing is applied.

BEGIN;

-- ===== 20261111180000_genie_graph
-- Genie editable question/answer graph (new tables only, nothing existing is touched)
CREATE TABLE IF NOT EXISTS "GenieNode" (
  "id" TEXT NOT NULL,
  "kind" TEXT NOT NULL DEFAULT 'menu',
  "questionEn" TEXT,
  "questionHi" TEXT,
  "answerEn" TEXT,
  "answerHi" TEXT,
  "linkLabelEn" TEXT,
  "linkLabelHi" TEXT,
  "linkHref" TEXT,
  "needsAgent" BOOLEAN NOT NULL DEFAULT false,
  "ticketType" TEXT,
  "x" DOUBLE PRECISION,
  "y" DOUBLE PRECISION,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GenieNode_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "GenieOption" (
  "id" TEXT NOT NULL,
  "fromId" TEXT NOT NULL,
  "toId" TEXT NOT NULL,
  "labelEn" TEXT NOT NULL,
  "labelHi" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "GenieOption_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "GenieOption_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "GenieNode"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "GenieOption_toId_fkey" FOREIGN KEY ("toId") REFERENCES "GenieNode"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "GenieOption_fromId_toId_key" ON "GenieOption"("fromId", "toId");
CREATE INDEX IF NOT EXISTS "GenieOption_fromId_idx" ON "GenieOption"("fromId");
CREATE INDEX IF NOT EXISTS "GenieOption_toId_idx" ON "GenieOption"("toId");

-- ===== 20261111210000_hidden_menus
-- Sidebar menu visibility (additive, nullable). NULL = never configured -> app default (Exam Protection hidden).
ALTER TABLE "AppFlags" ADD COLUMN IF NOT EXISTS "hiddenMenus" TEXT;

-- ===== 20261116100000_course_banner
ALTER TABLE "Class" ADD COLUMN IF NOT EXISTS "bannerUrl" TEXT;

-- ===== 20261117120000_offering_website
ALTER TABLE "CourseOffering" ADD COLUMN IF NOT EXISTS "website" JSONB;

-- ===== 20261118100000_course_type
ALTER TABLE "Class" ADD COLUMN IF NOT EXISTS "courseType" TEXT;

-- ===== 20261118120000_site_rows
-- Former website database tables, stored as JSON rows in the platform database.
CREATE TABLE IF NOT EXISTS "SiteRow" (
    "tableName" TEXT NOT NULL,
    "rowKey" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteRow_pkey" PRIMARY KEY ("tableName", "rowKey")
);

CREATE INDEX IF NOT EXISTS "SiteRow_tableName_idx" ON "SiteRow"("tableName");
-- Lookups by email are the most common filter on these tables.
CREATE INDEX IF NOT EXISTS "SiteRow_email_idx" ON "SiteRow"("tableName", (lower("data"->>'email')));

-- ===== 20261119100000_support_calls
CREATE TABLE IF NOT EXISTS "SupportCall" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'CALL',
    "status" TEXT NOT NULL DEFAULT 'RINGING',
    "callerId" TEXT NOT NULL,
    "managerId" TEXT,
    "phone" TEXT,
    "note" TEXT,
    "offer" TEXT,
    "answer" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupportCall_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "SupportCall_status_type_idx" ON "SupportCall"("status", "type");
CREATE INDEX IF NOT EXISTS "SupportCall_callerId_idx" ON "SupportCall"("callerId");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SupportCall_callerId_fkey') THEN ALTER TABLE "SupportCall" ADD CONSTRAINT "SupportCall_callerId_fkey" FOREIGN KEY ("callerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SupportCall_managerId_fkey') THEN ALTER TABLE "SupportCall" ADD CONSTRAINT "SupportCall_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE; END IF; END $$;

-- ===== 20261119120000_support_call_history
ALTER TABLE "SupportCall" ADD COLUMN IF NOT EXISTS "scheduledFor" TIMESTAMP(3);
ALTER TABLE "SupportCall" ADD COLUMN IF NOT EXISTS "answeredAt" TIMESTAMP(3);
ALTER TABLE "SupportCall" ADD COLUMN IF NOT EXISTS "endedAt" TIMESTAMP(3);
CREATE INDEX IF NOT EXISTS "SupportCall_createdAt_idx" ON "SupportCall"("createdAt");

-- Group calls: participants (who joined / left) and pairwise WebRTC signals.
CREATE TABLE IF NOT EXISTS "SupportCallParticipant" (
    "id" TEXT NOT NULL,
    "callId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leftAt" TIMESTAMP(3),
    "video" TEXT NOT NULL DEFAULT 'off',
    CONSTRAINT "SupportCallParticipant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "SupportCallParticipant_callId_userId_key" ON "SupportCallParticipant"("callId", "userId");
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SupportCallParticipant_callId_fkey') THEN ALTER TABLE "SupportCallParticipant" ADD CONSTRAINT "SupportCallParticipant_callId_fkey" FOREIGN KEY ("callId") REFERENCES "SupportCall"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SupportCallParticipant_userId_fkey') THEN ALTER TABLE "SupportCallParticipant" ADD CONSTRAINT "SupportCallParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;

CREATE TABLE IF NOT EXISTS "SupportCallSignal" (
    "id" TEXT NOT NULL,
    "callId" TEXT NOT NULL,
    "fromId" TEXT NOT NULL,
    "toId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "sdp" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupportCallSignal_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "SupportCallSignal_callId_toId_idx" ON "SupportCallSignal"("callId", "toId");
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SupportCallSignal_callId_fkey') THEN ALTER TABLE "SupportCallSignal" ADD CONSTRAINT "SupportCallSignal_callId_fkey" FOREIGN KEY ("callId") REFERENCES "SupportCall"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;

-- ===== 20261119140000_login_devices
-- Login activity: device + coarse location per login (all nullable; older rows stay as they are).
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "deviceId" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "deviceName" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "platform" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "os" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "appVersion" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "ip" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "city" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "region" TEXT;
ALTER TABLE "LoginLog" ADD COLUMN IF NOT EXISTS "country" TEXT;
CREATE INDEX IF NOT EXISTS "LoginLog_userId_timestamp_idx" ON "LoginLog"("userId", "timestamp");

-- ===== 20261119160000_genie_learned_qa
-- GenZie community learning queue (manager-approved Q&A used for community auto-replies).
CREATE TABLE IF NOT EXISTS "GenieLearnedQA" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "source" TEXT NOT NULL DEFAULT 'STAFF_REPLY',
    "courseId" TEXT,
    "questionMessageId" TEXT,
    "answerMessageId" TEXT,
    "askedById" TEXT,
    "answeredById" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "GenieLearnedQA_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "GenieLearnedQA_answerMessageId_key" ON "GenieLearnedQA"("answerMessageId");
CREATE INDEX IF NOT EXISTS "GenieLearnedQA_status_idx" ON "GenieLearnedQA"("status");

-- ===== 20261119180000_coupon_partner_fields
-- One coupon list for app + website: partner-issued coupons (from /api/site/partner-coupons) now live in "Coupon".
ALTER TABLE "Coupon" ADD COLUMN IF NOT EXISTS "partnerId" TEXT;
ALTER TABLE "Coupon" ADD COLUMN IF NOT EXISTS "issuedToEmail" TEXT;
CREATE INDEX IF NOT EXISTS "Coupon_partnerId_issuedToEmail_idx" ON "Coupon"("partnerId", "issuedToEmail");

-- ===== Record these in Prisma's migration history, so a later `prisma migrate deploy` skips them
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, 'a2ca3175a3f4bf480665aee2536256678533b3a56390c87f3eb66fa72fb824d7', '20261111180000_genie_graph', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261111180000_genie_graph');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, 'd0884d7c4f0ab334889170d908f1c6d069edcab3c9b4b8c8567f10de20a2b0ab', '20261111210000_hidden_menus', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261111210000_hidden_menus');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, '7703d441a1129f517d58d7eab01d37f882d95935f1aa3cfc6319f4b82df00304', '20261116100000_course_banner', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261116100000_course_banner');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, 'c91bd3ac1ef4c4c8fa7992800f111baab02d9802608b9a7a46ddc644113b7567', '20261117120000_offering_website', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261117120000_offering_website');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, 'cc5c98c36bb8ab29267d5768a36e527524f070de35eee738f83cc3be62461aa1', '20261118100000_course_type', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261118100000_course_type');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, 'c3eeb6c681dafd7fc4999dfd17b86088e07dd0a9c082e5b68dbaee5455d8a279', '20261118120000_site_rows', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261118120000_site_rows');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, '34df2f9b6f3a0d522baf547d68d9cc52c6c5829de2b9f8ba9555b0f80ca98172', '20261119100000_support_calls', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261119100000_support_calls');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, 'e188f65a021c4828c312ea337125d3eb4c987e98548a233549407a550697c7e6', '20261119120000_support_call_history', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261119120000_support_call_history');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, '74a7ff222d84d7cb5bbb53c751dc62ecee1f58da6da638290515d7d8f2e685f2', '20261119140000_login_devices', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261119140000_login_devices');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, '99ed6b96020364fc95767437dacaf3014408eeb12b2cb3138258b74ae5ff8c1b', '20261119160000_genie_learned_qa', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261119160000_genie_learned_qa');
INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) SELECT gen_random_uuid()::text, '4d94cab696267fe8bf695da3072f2c4239c4417b08e51c9dfd49b3822c5ab180', '20261119180000_coupon_partner_fields', now(), now(), 1 WHERE NOT EXISTS (SELECT 1 FROM "_prisma_migrations" WHERE migration_name = '20261119180000_coupon_partner_fields');

COMMIT;
