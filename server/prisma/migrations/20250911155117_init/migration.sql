CREATE EXTENSION IF NOT EXISTS citext;

-- CreateEnum
CREATE TYPE "public"."BrewingMethod" AS ENUM ('DRIP_MACHINE', 'POUR_OVER', 'FRENCH_PRESS', 'AEROPRESS', 'ESPRESSO', 'MOKA_POT', 'COLD_BREW', 'CHEMEX', 'SYPHON');

-- CreateEnum
CREATE TYPE "public"."GrindPreference" AS ENUM ('WHOLE_BEAN', 'EXTRA_FINE', 'FINE', 'MEDIUM', 'MEDIUM_COARSE', 'COARSE');

-- CreateEnum
CREATE TYPE "public"."RoastLevel" AS ENUM ('LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK');

-- CreateEnum
CREATE TYPE "public"."subscriptionInterest" AS ENUM ('WEEKLY', 'BIWEEKLY', 'MONTHLY', 'NOT_SURE');

-- CreateEnum
CREATE TYPE "public"."PackageSizeOz" AS ENUM ('OZ_12', 'OZ_16', 'OZ_24', 'OZ_32', 'OZ_48', 'OZ_64');

-- CreateEnum
CREATE TYPE "public"."CaffeinePreference" AS ENUM ('REGULAR', 'HALF_CAFF', 'DECAF', 'EXTRA_STRENGTH');

-- CreateEnum
CREATE TYPE "public"."CurrencyCode" AS ENUM ('USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'MXN', 'BRL');

-- CreateEnum
CREATE TYPE "public"."PreRegStatus" AS ENUM ('PENDING', 'VERIFIED', 'MIGRATED');

-- CreateTable
CREATE TABLE "public"."PreRegistrationUser" (
    "id" TEXT NOT NULL,
    "email" CITEXT NOT NULL,
    "username" CITEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "emailVerifiedAt" TIMESTAMP(3),
    "verificationTokenHash" TEXT,
    "verificationExpiresAt" TIMESTAMP(3),
    "lastVerificationSentAt" TIMESTAMP(3),
    "verificationTokenVersion" INTEGER NOT NULL DEFAULT 0,
    "status" "public"."PreRegStatus" NOT NULL DEFAULT 'PENDING',
    "migratedAt" TIMESTAMP(3),
    "migratedNote" TEXT,
    "favoriteCoffeeBrand" TEXT,
    "preferredBrewingTypes" "public"."BrewingMethod"[],
    "preferredRoastingCompanies" TEXT[],
    "grindPreference" "public"."GrindPreference",
    "roastLevel" "public"."RoastLevel",
    "packageSize" "public"."PackageSizeOz",
    "subscriptionInterest" "public"."subscriptionInterest",
    "tasteNotesLiked" TEXT[],
    "tasteNotesDisliked" TEXT[],
    "caffeinePreference" "public"."CaffeinePreference",
    "monthlyConsumptionOz" INTEGER,
    "monthlyCoffeeBudgetCents" INTEGER,
    "country" TEXT,
    "stateOrRegion" TEXT,
    "referralSource" TEXT,
    "notes" TEXT,
    "deviceTimeZone" TEXT,
    "monthlyBudgetCurrency" "public"."CurrencyCode" DEFAULT 'USD',
    "captchaScore" DOUBLE PRECISION,
    "honeypotValue" TEXT,
    "consentTermsAt" TIMESTAMP(3),
    "consentPrivacyAt" TIMESTAMP(3),
    "marketingOptInAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PreRegistrationUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DonationIntent" (
    "id" TEXT NOT NULL,
    "preRegUserId" TEXT,
    "email" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'INITIATED',
    "stripeSessionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "currency" "public"."CurrencyCode" NOT NULL DEFAULT 'USD',

    CONSTRAINT "DonationIntent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PreRegistrationUser_email_key" ON "public"."PreRegistrationUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PreRegistrationUser_username_key" ON "public"."PreRegistrationUser"("username");

-- CreateIndex
CREATE INDEX "PreRegistrationUser_createdAt_idx" ON "public"."PreRegistrationUser"("createdAt");

-- CreateIndex
CREATE INDEX "PreRegistrationUser_status_createdAt_idx" ON "public"."PreRegistrationUser"("status", "createdAt");

-- CreateIndex
CREATE INDEX "PreRegistrationUser_country_idx" ON "public"."PreRegistrationUser"("country");

-- CreateIndex
CREATE INDEX "DonationIntent_email_createdAt_idx" ON "public"."DonationIntent"("email", "createdAt");

-- AddForeignKey
ALTER TABLE "public"."DonationIntent" ADD CONSTRAINT "DonationIntent_preRegUserId_fkey" FOREIGN KEY ("preRegUserId") REFERENCES "public"."PreRegistrationUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
