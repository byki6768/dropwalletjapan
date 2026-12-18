import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`system:${ip}`, 40, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const client = getSupabaseAnonServerClient();
  if (!client) {
    return NextResponse.json({
      ok: true,
      mode: "mock",
      sources: 0,
      lastCrawlMinutes: null,
      dropCount: 0,
      soldOutCount: 0,
    });
  }

  const [{ count: sources }, { data: lastLog }, { count: dropCount }, { count: soldOutCount }] =
    await Promise.all([
      client
        .from("crawl_sources")
        .select("*", { count: "exact", head: true })
        .contains("target_apps", ["dropwallet"]),
      client
        .from("crawl_logs")
        .select("finished_at,started_at,status")
        .eq("target_app", "dropwallet")
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      client.from("drops").select("*", { count: "exact", head: true }),
      client
        .from("drops")
        .select("*", { count: "exact", head: true })
        .eq("stock_status", "sold_out"),
    ]);

  const finishedAt = lastLog?.finished_at ?? lastLog?.started_at ?? null;
  const lastCrawlMinutes = finishedAt
    ? Math.max(
        0,
        Math.round((Date.now() - new Date(finishedAt).getTime()) / 60_000),
      )
    : null;

  return NextResponse.json({
    ok: true,
    mode: "live",
    sources: sources ?? 0,
    lastCrawlMinutes,
    lastStatus: lastLog?.status ?? null,
    dropCount: dropCount ?? 0,
    soldOutCount: soldOutCount ?? 0,
  });
}
