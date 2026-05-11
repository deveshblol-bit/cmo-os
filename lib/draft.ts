import { prisma } from "@/lib/prisma";

// Generate an email draft based on company research and opportunity
export async function generateEmailDraft(companyId: string, contactId?: string) {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      researchProfiles: { orderBy: { updatedAt: "desc" }, take: 1 },
      opportunities: { orderBy: { totalScore: "desc" }, take: 1 },
      contacts: { take: 1 },
    },
  });

  if (!company) return null;

  const research = company.researchProfiles[0];
  const opportunity = company.opportunities[0];
  const contact = contactId ? company.contacts.find((c) => c.id === contactId) : company.contacts[0];

  // Build the angle based on research
  let angle = "GTM improvement";
  let subject = `Quick GTM idea for ${company.name}`;
  let body = `Hi there,\n\nSaw what you're building with ${company.name} — `;

  if (research?.gtmMaturity?.toLowerCase().includes("early")) {
    angle = "Product-led growth and onboarding";
    body += `looks like there's an opportunity to strengthen your go-to-market positioning and onboarding flow.\n\n`;
  } else {
    body += `great product momentum. I think there's an opportunity to accelerate your GTM and user activation.\n\n`;
  }

  body += `I help with exactly this kind of thing — building cleaner activation flows, GTM messaging, and product-led strategies.\n\n`;
  body += `Happy to share a few concrete ideas if useful.\n\nBest,\nDevesh`;

  const finalContactId = contactId || contact?.id;

  // If no contact, create draft without contactId
  if (!finalContactId) {
    const draft = await prisma.emailDraft.upsert({
      where: {
        id: `${companyId}-draft`,
      },
      create: {
        id: `${companyId}-draft`,
        companyId,
        currentSubject: subject,
        currentBody: body,
        currentAngle: angle,
        rationale: opportunity?.problem || "GTM opportunity",
        draftStatus: "PENDING_REVIEW",
      },
      update: {
        currentSubject: subject,
        currentBody: body,
        currentAngle: angle,
        draftStatus: "PENDING_REVIEW",
        updatedAt: new Date(),
      },
    });

    await prisma.emailDraftVersion.create({
      data: {
        emailDraftId: draft.id,
        subject,
        body,
        angle,
        createdFrom: "GENERATED",
        isActive: true,
      },
    });

    return draft;
  }

  const draft = await prisma.emailDraft.upsert({
    where: {
      companyId_contactId: {
        companyId,
        contactId: finalContactId,
      },
    },
    create: {
      companyId,
      contactId: finalContactId,
      currentSubject: subject,
      currentBody: body,
      currentAngle: angle,
      rationale: opportunity?.problem || "GTM opportunity",
      draftStatus: "PENDING_REVIEW",
    },
    update: {
      currentSubject: subject,
      currentBody: body,
      currentAngle: angle,
      draftStatus: "PENDING_REVIEW",
      updatedAt: new Date(),
    },
  });

  // Create initial draft version
  const version = await prisma.emailDraftVersion.create({
    data: {
      emailDraftId: draft.id,
      subject,
      body,
      angle,
      createdFrom: "GENERATED",
      isActive: true,
    },
  });

  // Update active version
  await prisma.emailDraft.update({
    where: { id: draft.id },
    data: { activeVersionId: version.id },
  });

  return draft;
}

// Generate drafts for all RESEARCHED companies without drafts
export async function generateMissingDrafts() {
  const researched = await prisma.company.findMany({
    where: { companyStatus: "RESEARCHED" },
    include: {
      emailDrafts: true,
      contacts: { take: 1 },
    },
  });

  const results = [];

  for (const company of researched) {
    // Skip if already has draft
    if (company.emailDrafts.length > 0) {
      results.push({ id: company.id, name: company.name, status: "skipped" });
      continue;
    }

    try {
      const contact = company.contacts[0];
      await generateEmailDraft(company.id, contact?.id);
      results.push({ id: company.id, name: company.name, status: "created" });
    } catch (error) {
      results.push({
        id: company.id,
        name: company.name,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return results;
}
