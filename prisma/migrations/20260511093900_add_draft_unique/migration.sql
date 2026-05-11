-- Add unique constraint on EmailDraft(companyId, contactId)
ALTER TABLE "EmailDraft" ADD CONSTRAINT "EmailDraft_companyId_contactId_key" UNIQUE ("companyId", "contactId");
