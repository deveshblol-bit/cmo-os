import { NextRequest, NextResponse } from "next/server";
import { generateMissingDrafts } from "@/lib/draft";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const bearer = authHeader?.replace(/^Bearer\s+/i, "");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && bearer !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = await generateMissingDrafts();

  const created = results.filter((r) => r.status === "created").length;
  const skipped = results.filter((r) => r.status === "skipped").length;
  const failed = results.filter((r) => r.status === "failed").length;

  return NextResponse.json({
    ok: true,
    total: results.length,
    created,
    skipped,
    failed,
    results,
  });
}
