import { prisma } from "@/lib/prisma";

export async function getDashboardStats() {
  const [newLeads, needReview, approved, sent] = await Promise.all([
    prisma.company.count({ where: { companyStatus: "NEW" } }),
    prisma.emailDraft.count({ where: { draftStatus: "PENDING_REVIEW" } }),
    prisma.emailDraft.count({ where: { draftStatus: "APPROVED" } }),
    prisma.emailDraft.count({ where: { draftStatus: "SENT" } }),
  ]);

  return [
    { label: "New leads", value: String(newLeads), note: "awaiting research" },
    { label: "Need review", value: String(needReview), note: "drafts waiting" },
    { label: "Approved", value: String(approved), note: "ready to send" },
    { label: "Sent", value: String(sent), note: "manual sends" },
  ];
}

export async function getPriorityLeads(limit = 5) {
  const leads = await prisma.company.findMany({
    take: limit,
    orderBy: { discoveredAt: "desc" },
    include: {
      opportunities: {
        orderBy: { totalScore: "desc" },
        take: 1,
      },
    },
  });

  return leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    source: lead.source,
    score: lead.opportunities[0]?.totalScore ?? 0,
    status: lead.companyStatus,
  }));
}

export async function getLeads() {
  return prisma.company.findMany({
    orderBy: { discoveredAt: "desc" },
    include: {
      opportunities: {
        orderBy: { totalScore: "desc" },
        take: 1,
      },
    },
  });
}

export async function getApprovalQueue() {
  return prisma.emailDraft.findMany({
    where: {
      draftStatus: {
        in: ["PENDING_REVIEW", "EDITED"],
      },
    },
    orderBy: { generatedAt: "desc" },
    include: {
      company: true,
      contact: true,
    },
  });
}

export async function getSourceSummary() {
  const runs = await prisma.sourceRun.groupBy({
    by: ["source", "status"],
    _count: { _all: true },
  });

  const sourceMap = new Map<string, { name: string; status: string; newLeads: number }>();

  for (const run of runs) {
    const current = sourceMap.get(run.source) ?? {
      name: run.source,
      status: run.status,
      newLeads: 0,
    };
    current.status = run.status;
    current.newLeads += run._count._all;
    sourceMap.set(run.source, current);
  }

  return Array.from(sourceMap.values());
}

export async function getSentDrafts() {
  return prisma.emailDraft.findMany({
    where: { draftStatus: "SENT" },
    orderBy: { sentAt: "desc" },
    include: {
      company: true,
      contact: true,
    },
  });
}

export async function getLeadDetail(id: string) {
  return prisma.company.findUnique({
    where: { id },
    include: {
      researchProfiles: {
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
      opportunities: {
        orderBy: { totalScore: "desc" },
        take: 1,
      },
      emailDrafts: {
        orderBy: { updatedAt: "desc" },
        take: 1,
        include: {
          contact: true,
          versions: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
      leadThreads: {
        orderBy: { updatedAt: "desc" },
        take: 1,
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });
}
