import { prisma } from "../lib/prisma";

async function main() {
  console.log("Seeding database...");

  // Create sample companies
  const arcflow = await prisma.company.create({
    data: {
      name: "Arcflow",
      domain: "arcflow.ai",
      website: "https://arcflow.ai",
      source: "HN",
      sourceUrl: "https://news.ycombinator.com/item?id=123456",
      description: "Workflow automation for internal ops teams",
      stage: "Seed",
      category: "AI infra",
      location: "San Francisco",
      companyStatus: "RESEARCHED",
      discoveredAt: new Date(),
    },
  });

  const signaldesk = await prisma.company.create({
    data: {
      name: "SignalDesk",
      domain: "signaldesk.io",
      website: "https://signaldesk.io",
      source: "YC",
      sourceUrl: "https://www.ycombinator.com/companies/signaldesk",
      description: "B2B SaaS platform for sales teams",
      stage: "Series A",
      category: "B2B SaaS",
      location: "New York",
      companyStatus: "QUALIFIED",
      discoveredAt: new Date(),
    },
  });

  // Create research profiles
  await prisma.researchProfile.create({
    data: {
      companyId: arcflow.id,
      homepageSummary: "Automation platform that lets teams build internal workflows without code.",
      productSummary: "Visual workflow builder targeting operations teams. Self-serve deployment.",
      icp: "Operations teams at Series A+ startups and mid-market companies",
      useCases: "Process automation, approval flows, data integration",
      gtmMaturity: "Early — strong product, weak go-to-market positioning",
      opportunitySummary: "Clear opportunity to build tighter activation flow and PLG microsite for better onboarding.",
    },
  });

  // Create opportunities
  await prisma.opportunity.create({
    data: {
      companyId: arcflow.id,
      fitScore: 85,
      timingScore: 80,
      gtmNeedScore: 88,
      personalizationScore: 75,
      riskScore: 10,
      totalScore: 82,
      problem: "Weak onboarding and go-to-market positioning despite strong product",
      proposedOffer: "Build a tighter activation/product-led GTM layer with onboarding microsite",
      rationale: "Strong technical product, clear buyer, but missing GTM execution. Can build fast.",
      confidence: 0.82,
      status: "OPEN",
    },
  });

  // Create contacts
  const arcflowContact = await prisma.contact.create({
    data: {
      companyId: arcflow.id,
      name: "Sarah Chen",
      role: "Founder",
      email: "sarah@arcflow.ai",
      linkedinUrl: "https://linkedin.com/in/sarahchen",
      confidence: 0.9,
    },
  });

  // Create lead thread
  const thread = await prisma.leadThread.create({
    data: {
      companyId: arcflow.id,
    },
  });

  // Create initial email draft
  const draft = await prisma.emailDraft.create({
    data: {
      companyId: arcflow.id,
      contactId: arcflowContact.id,
      currentSubject: "quick GTM idea for Arcflow",
      currentBody:
        "saw what you're building with Arcflow — feels like there's probably a cleaner activation / GTM layer you could ship around onboarding and conversion.\n\ni build pretty fast and could help sketch or build that if useful.\n\nhappy to send a few concrete ideas if you want.",
      currentAngle: "activation tooling + onboarding",
      rationale: "Strong signal on product, weak onboarding.",
      draftStatus: "PENDING_REVIEW",
    },
  });

  // Create initial draft version
  await prisma.emailDraftVersion.create({
    data: {
      emailDraftId: draft.id,
      subject: "quick GTM idea for Arcflow",
      body: "saw what you're building with Arcflow — feels like there's probably a cleaner activation / GTM layer you could ship around onboarding and conversion.\n\ni build pretty fast and could help sketch or build that if useful.\n\nhappy to send a few concrete ideas if you want.",
      angle: "activation tooling + onboarding",
      createdFrom: "GENERATED",
      isActive: true,
    },
  });

  console.log("Seeding complete!");
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
