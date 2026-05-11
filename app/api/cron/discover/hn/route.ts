import { NextRequest, NextResponse } from "next/server";
import { runHackerNewsDiscovery } from "@/lib/discovery";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const bearer = authHeader?.replace(/^Bearer\s+/i, "");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && bearer !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limitParam = request.nextUrl.searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : 20;

  const result = await runHackerNewsDiscovery(Number.isFinite(limit) ? limit : 20);

  return NextResponse.json({
    ok: true,
    source: result.source,
    status: result.status,
    newCompanies: result.newCompanies,
    updatedCompanies: result.updatedCompanies,
    duplicateCompanies: result.duplicateCompanies,
    finishedAt: result.finishedAt,
  });
}
