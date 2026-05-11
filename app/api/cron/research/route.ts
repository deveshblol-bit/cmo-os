import { NextRequest, NextResponse } from "next/server";
import { researchNewCompanies } from "@/lib/research";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const bearer = authHeader?.replace(/^Bearer\s+/i, "");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && bearer !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = await researchNewCompanies();

  const successful = results.filter((r) => r.status === "success").length;
  const failed = results.filter((r) => r.status === "failed").length;

  return NextResponse.json({
    ok: true,
    total: results.length,
    successful,
    failed,
    results,
  });
}
