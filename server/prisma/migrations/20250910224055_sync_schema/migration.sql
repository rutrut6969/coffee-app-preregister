/*
  Warnings:

  - You are about to drop the column `verificationToken` on the `PreRegistrationUser` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."PreRegStatus" AS ENUM ('PENDING', 'VERIFIED', 'MIGRATED');

-- AlterTable
ALTER TABLE "public"."PreRegistrationUser" DROP COLUMN "verificationToken",
ADD COLUMN     "lastVerificationSentAt" TIMESTAMP(3),
ADD COLUMN     "verificationTokenHash" TEXT,
ADD COLUMN     "verificationTokenVersion" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "email" SET DATA TYPE CITEXT,
ALTER COLUMN "username" SET DATA TYPE CITEXT;

-- Enable case-insensitive text support
CREATE EXTENSION IF NOT EXISTS citext;

