import { prisma } from "@/lib/prisma";
import { discoverFromHackerNews } from "@/lib/hn";

export async function runHackerNewsDiscovery(limit = 20) {
  const run = await prisma.sourceRun.create({
    data: {
      source: "Hacker News",
      status: "RUNNING",
      startedAt: new Date(),
      notes: `Starting HN discovery with limit ${limit}`,
    },
  });

  try {
    const discoveries = await discoverFromHackerNews(limit);

    let newCompanies = 0;
    let updatedCompanies = 0;
    let duplicateCompanies = 0;

    for (const item of discoveries) {
      const existing = item.domain
        ? await prisma.company.findUnique({ where: { domain: item.domain } })
        : null;

      if (existing) {
        duplicateCompanies += 1;
        await prisma.company.update({
          where: { id: existing.id },
          data: {
            website: existing.website ?? item.website,
            sourceUrl: existing.sourceUrl ?? item.sourceUrl,
            description: existing.description ?? item.description,
            category: existing.category ?? "HN Discovery",
          },
        });
        updatedCompanies += 1;
        continue;
      }

      await prisma.company.create({
        data: {
          name: item.name,
          domain: item.domain,
          website: item.website,
          source: "Hacker News",
          sourceUrl: item.sourceUrl,
          description: item.description,
          category: "HN Discovery",
          companyStatus: "NEW",
          discoveredAt: item.launchedAt,
        },
      });

      newCompanies += 1;
    }

    const finished = await prisma.sourceRun.update({
      where: { id: run.id },
      data: {
        status: "SUCCEEDED",
        finishedAt: new Date(),
        newCompanies,
        updatedCompanies,
        duplicateCompanies,
        payload: discoveries,
        notes: `Processed ${discoveries.length} HN candidates`,
      },
    });

    return finished;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    await prisma.sourceRun.update({
      where: { id: run.id },
      data: {
        status: "FAILED",
        finishedAt: new Date(),
        notes: message,
      },
    });

    throw error;
  }
}
