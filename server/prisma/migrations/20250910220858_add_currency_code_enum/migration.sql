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

-- CreateTable
CREATE TABLE "public"."PreRegistrationUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "emailVerifiedAt" TIMESTAMP(3),
    "verificationToken" TEXT,
    "verificationExpiresAt" TIMESTAMP(3),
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
    "consentTermsAt" TIMESTAMP(3),
    "consentPrivacyAt" TIMESTAMP(3),
    "marketingOptIn" TIMESTAMP(3),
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

    CONSTRAINT "DonationIntent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PreRegistrationUser_email_key" ON "public"."PreRegistrationUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PreRegistrationUser_username_key" ON "public"."PreRegistrationUser"("username");

-- CreateIndex
CREATE INDEX "PreRegistrationUser_createdAt_idx" ON "public"."PreRegistrationUser"("createdAt");

-- CreateIndex
CREATE INDEX "DonationIntent_email_createdAt_idx" ON "public"."DonationIntent"("email", "createdAt");

-- AddForeignKey
ALTER TABLE "public"."DonationIntent" ADD CONSTRAINT "DonationIntent_preRegUserId_fkey" FOREIGN KEY ("preRegUserId") REFERENCES "public"."PreRegistrationUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
