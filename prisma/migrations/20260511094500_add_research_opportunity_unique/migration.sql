-- Add unique constraint on ResearchProfile(companyId)
ALTER TABLE "ResearchProfile" ADD CONSTRAINT "ResearchProfile_companyId_key" UNIQUE ("companyId");

-- Add unique constraint on Opportunity(companyId)  
ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_companyId_key" UNIQUE ("companyId");
