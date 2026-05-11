import { prisma } from "@/lib/prisma";

// Simple web scraping utility for company sites
async function fetchWebpage(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "cmo-os/1.0" },
      next: { revalidate: 0 },
    });

    if (!response.ok) return "";

    const html = await response.text();

    // Extract text from HTML (very basic)
    const text = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();

    return text.substring(0, 2000);
  } catch {
    return "";
  }
}

// Build a research profile from available company data
export async function generateResearchProfile(companyId: string) {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
  });

  if (!company) return null;

  let homepage = "";
  let productSummary = "";
  let opportunity = "";

  if (company.website) {
    homepage = await fetchWebpage(company.website);
  }

  // Simple heuristics for product summary
  if (homepage) {
    const lines = homepage.split(/[.!?]+/).slice(0, 3);
    productSummary = lines.join(". ").substring(0, 300);
  } else if (company.description) {
    productSummary = company.description.substring(0, 300);
  }

  // Infer GTM maturity and opportunity
  const hasGTMSignals =
    homepage.toLowerCase().includes("pricing") ||
    homepage.toLowerCase().includes("demo") ||
    homepage.toLowerCase().includes("contact");

  if (!hasGTMSignals) {
    opportunity = `Early-stage GTM. Product appears mature but needs stronger go-to-market positioning, onboarding flow, or sales messaging.`;
  } else {
    opportunity = `GTM in motion. Consider activation/retention optimization or GTM expansion angles.`;
  }

  const profile = await prisma.researchProfile.upsert({
    where: { companyId },
    create: {
      companyId,
      homepageSummary: homepage.substring(0, 500) || null,
      productSummary: productSummary || null,
      icp: "B2B SaaS, mid-market, enterprise",
      useCases: "Internal operations, product management, sales enablement",
      gtmMaturity: hasGTMSignals ? "Growing" : "Early",
      opportunitySummary: opportunity,
      sourceEvidence: { fetched_at: new Date().toISOString() },
    },
    update: {
      homepageSummary: homepage.substring(0, 500) || null,
      productSummary: productSummary || null,
      opportunitySummary: opportunity,
      updatedAt: new Date(),
    },
  });

  return profile;
}

// Score a company opportunity
export async function scoreCompanyOpportunity(companyId: string) {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: { researchProfiles: { take: 1 } },
  });

  if (!company) return null;

  const research = company.researchProfiles[0];

  // Simple scoring logic
  let fitScore = 50;
  let timingScore = 60;
  let gtmNeedScore = 70;
  let personalizationScore = 40;
  let riskScore = 20;

  // Adjust based on research
  if (research) {
    if (research.gtmMaturity?.toLowerCase().includes("early")) {
      gtmNeedScore += 20;
      fitScore += 15;
    }
    if (research.opportunitySummary?.toLowerCase().includes("positioning")) {
      gtmNeedScore += 10;
    }
  }

  // Recent discoveries score higher on timing
  const daysOld = Math.floor(
    (Date.now() - company.discoveredAt.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (daysOld < 7) {
    timingScore += 20;
  } else if (daysOld < 30) {
    timingScore += 10;
  }

  const totalScore = Math.round((fitScore + timingScore + gtmNeedScore + personalizationScore) / 3);

  const opportunity = await prisma.opportunity.upsert({
    where: { companyId },
    create: {
      companyId,
      fitScore: Math.min(100, fitScore),
      timingScore: Math.min(100, timingScore),
      gtmNeedScore: Math.min(100, gtmNeedScore),
      personalizationScore: Math.min(100, personalizationScore),
      riskScore: Math.min(100, riskScore),
      totalScore: Math.min(100, totalScore),
      problem: research?.opportunitySummary || "GTM opportunity identified",
      proposedOffer: "Build GTM improvements together",
      confidence: 0.7,
    },
    update: {
      fitScore: Math.min(100, fitScore),
      timingScore: Math.min(100, timingScore),
      gtmNeedScore: Math.min(100, gtmNeedScore),
      personalizationScore: Math.min(100, personalizationScore),
      riskScore: Math.min(100, riskScore),
      totalScore: Math.min(100, totalScore),
      updatedAt: new Date(),
    },
  });

  return opportunity;
}

// Research all NEW companies
export async function researchNewCompanies() {
  const newCompanies = await prisma.company.findMany({
    where: { companyStatus: "NEW" },
    take: 10,
  });

  const results = [];

  for (const company of newCompanies) {
    try {
      await generateResearchProfile(company.id);
      await scoreCompanyOpportunity(company.id);

      await prisma.company.update({
        where: { id: company.id },
        data: { companyStatus: "RESEARCHED", lastResearchedAt: new Date() },
      });

      results.push({ id: company.id, name: company.name, status: "success" });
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
