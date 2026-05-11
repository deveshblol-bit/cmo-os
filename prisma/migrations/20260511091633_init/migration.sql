-- CreateEnum
CREATE TYPE "CompanyStatus" AS ENUM ('NEW', 'RESEARCHED', 'QUALIFIED', 'DRAFTED', 'APPROVED', 'SENT', 'REPLIED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "DraftStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'EDITED', 'READY_TO_SEND', 'SENT', 'REJECTED', 'FAILED');

-- CreateEnum
CREATE TYPE "RunStatus" AS ENUM ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'PARTIAL');

-- CreateEnum
CREATE TYPE "OpportunityStatus" AS ENUM ('OPEN', 'REVIEW_NEEDED', 'APPROVED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "OutreachEventType" AS ENUM ('GENERATED', 'APPROVED', 'SENT', 'DELIVERED', 'OPENED', 'CLICKED', 'REPLIED', 'FAILED');

-- CreateEnum
CREATE TYPE "ThreadMessageRole" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM');

-- CreateEnum
CREATE TYPE "DraftVersionSource" AS ENUM ('GENERATED', 'CHAT_EDIT', 'MANUAL_EDIT');

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "domain" TEXT,
    "website" TEXT,
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "description" TEXT,
    "stage" TEXT,
    "category" TEXT,
    "location" TEXT,
    "companyStatus" "CompanyStatus" NOT NULL DEFAULT 'NEW',
    "discoveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastResearchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResearchProfile" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "homepageSummary" TEXT,
    "productSummary" TEXT,
    "icp" TEXT,
    "useCases" TEXT,
    "gtmMaturity" TEXT,
    "opportunitySummary" TEXT,
    "rawNotes" TEXT,
    "sourceEvidence" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResearchProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contact" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT,
    "role" TEXT,
    "email" TEXT,
    "linkedinUrl" TEXT,
    "xUrl" TEXT,
    "source" TEXT,
    "confidence" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Opportunity" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "fitScore" INTEGER NOT NULL DEFAULT 0,
    "timingScore" INTEGER NOT NULL DEFAULT 0,
    "gtmNeedScore" INTEGER NOT NULL DEFAULT 0,
    "personalizationScore" INTEGER NOT NULL DEFAULT 0,
    "riskScore" INTEGER NOT NULL DEFAULT 0,
    "totalScore" INTEGER NOT NULL DEFAULT 0,
    "problem" TEXT,
    "proposedOffer" TEXT,
    "rationale" TEXT,
    "confidence" DOUBLE PRECISION,
    "status" "OpportunityStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Opportunity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailDraft" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "contactId" TEXT,
    "currentSubject" TEXT,
    "currentBody" TEXT NOT NULL,
    "currentAngle" TEXT,
    "rationale" TEXT,
    "draftStatus" "DraftStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "activeVersionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailDraftVersion" (
    "id" TEXT NOT NULL,
    "emailDraftId" TEXT NOT NULL,
    "subject" TEXT,
    "body" TEXT NOT NULL,
    "angle" TEXT,
    "createdFrom" "DraftVersionSource" NOT NULL DEFAULT 'GENERATED',
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailDraftVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadThread" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeadThread_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadThreadMessage" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "role" "ThreadMessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadThreadMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutreachEvent" (
    "id" TEXT NOT NULL,
    "emailDraftId" TEXT NOT NULL,
    "provider" TEXT,
    "providerMessageId" TEXT,
    "eventType" "OutreachEventType" NOT NULL,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutreachEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceRun" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "status" "RunStatus" NOT NULL DEFAULT 'QUEUED',
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "newCompanies" INTEGER NOT NULL DEFAULT 0,
    "updatedCompanies" INTEGER NOT NULL DEFAULT 0,
    "duplicateCompanies" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SourceRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Feedback" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "result" TEXT,
    "responseType" TEXT,
    "rejectionReason" TEXT,
    "learning" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Company_domain_key" ON "Company"("domain");

-- CreateIndex
CREATE INDEX "Company_source_idx" ON "Company"("source");

-- CreateIndex
CREATE INDEX "Company_companyStatus_idx" ON "Company"("companyStatus");

-- CreateIndex
CREATE INDEX "Company_discoveredAt_idx" ON "Company"("discoveredAt");

-- CreateIndex
CREATE INDEX "ResearchProfile_companyId_idx" ON "ResearchProfile"("companyId");

-- CreateIndex
CREATE INDEX "Contact_companyId_idx" ON "Contact"("companyId");

-- CreateIndex
CREATE INDEX "Contact_email_idx" ON "Contact"("email");

-- CreateIndex
CREATE INDEX "Opportunity_companyId_idx" ON "Opportunity"("companyId");

-- CreateIndex
CREATE INDEX "Opportunity_status_idx" ON "Opportunity"("status");

-- CreateIndex
CREATE INDEX "Opportunity_totalScore_idx" ON "Opportunity"("totalScore");

-- CreateIndex
CREATE INDEX "EmailDraft_companyId_idx" ON "EmailDraft"("companyId");

-- CreateIndex
CREATE INDEX "EmailDraft_contactId_idx" ON "EmailDraft"("contactId");

-- CreateIndex
CREATE INDEX "EmailDraft_draftStatus_idx" ON "EmailDraft"("draftStatus");

-- CreateIndex
CREATE INDEX "EmailDraftVersion_emailDraftId_idx" ON "EmailDraftVersion"("emailDraftId");

-- CreateIndex
CREATE INDEX "EmailDraftVersion_isActive_idx" ON "EmailDraftVersion"("isActive");

-- CreateIndex
CREATE INDEX "LeadThread_companyId_idx" ON "LeadThread"("companyId");

-- CreateIndex
CREATE INDEX "LeadThreadMessage_threadId_idx" ON "LeadThreadMessage"("threadId");

-- CreateIndex
CREATE INDEX "LeadThreadMessage_createdAt_idx" ON "LeadThreadMessage"("createdAt");

-- CreateIndex
CREATE INDEX "OutreachEvent_emailDraftId_idx" ON "OutreachEvent"("emailDraftId");

-- CreateIndex
CREATE INDEX "OutreachEvent_eventType_idx" ON "OutreachEvent"("eventType");

-- CreateIndex
CREATE INDEX "OutreachEvent_providerMessageId_idx" ON "OutreachEvent"("providerMessageId");

-- CreateIndex
CREATE INDEX "SourceRun_source_idx" ON "SourceRun"("source");

-- CreateIndex
CREATE INDEX "SourceRun_status_idx" ON "SourceRun"("status");

-- CreateIndex
CREATE INDEX "SourceRun_createdAt_idx" ON "SourceRun"("createdAt");

-- CreateIndex
CREATE INDEX "Feedback_companyId_idx" ON "Feedback"("companyId");

-- AddForeignKey
ALTER TABLE "ResearchProfile" ADD CONSTRAINT "ResearchProfile_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDraft" ADD CONSTRAINT "EmailDraft_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDraft" ADD CONSTRAINT "EmailDraft_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDraft" ADD CONSTRAINT "EmailDraft_activeVersionId_fkey" FOREIGN KEY ("activeVersionId") REFERENCES "EmailDraftVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDraftVersion" ADD CONSTRAINT "EmailDraftVersion_emailDraftId_fkey" FOREIGN KEY ("emailDraftId") REFERENCES "EmailDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadThread" ADD CONSTRAINT "LeadThread_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadThreadMessage" ADD CONSTRAINT "LeadThreadMessage_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "LeadThread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutreachEvent" ADD CONSTRAINT "OutreachEvent_emailDraftId_fkey" FOREIGN KEY ("emailDraftId") REFERENCES "EmailDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
