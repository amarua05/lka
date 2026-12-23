-- CreateEnum
CREATE TYPE "MatchUse" AS ENUM ('MATCH_WORN', 'MATCH_ISSUED');

-- AlterTable
ALTER TABLE "Jersey" ADD COLUMN "matchUse" "MatchUse", ADD COLUMN "flaws" TEXT;

-- "Vintage" and "used" say nothing about wear, so those shirts have no condition until one is known.
CREATE TYPE "Condition_new" AS ENUM ('NEW_WITH_TAGS', 'MINT', 'EXCELLENT', 'GOOD', 'WORN');
ALTER TABLE "Jersey" ALTER COLUMN "condition" DROP NOT NULL;
ALTER TABLE "Jersey" ALTER COLUMN "condition" TYPE "Condition_new" USING (CASE WHEN "condition"::text = 'NEW_WITH_TAGS' THEN 'NEW_WITH_TAGS'::"Condition_new" END);
DROP TYPE "Condition";
ALTER TYPE "Condition_new" RENAME TO "Condition";

-- Fill in what the seller's own notes already say.
UPDATE "Jersey" SET "condition" = 'MINT' WHERE "condition" IS NULL AND ("notes" ILIKE '%mint condition%' OR "notes" ILIKE '%10/10 condition%');
UPDATE "Jersey" SET "condition" = 'EXCELLENT' WHERE "condition" IS NULL AND "notes" ILIKE '%excellent condition%';
UPDATE "Jersey" SET "matchUse" = 'MATCH_WORN' WHERE "notes" ILIKE 'match-worn%';
UPDATE "Jersey" SET "matchUse" = 'MATCH_ISSUED' WHERE "notes" ILIKE 'match-issued%';
