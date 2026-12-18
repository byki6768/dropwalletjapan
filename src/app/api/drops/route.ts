import { NextResponse } from "next/server";
import { z } from "zod";
import { toHubAreaCode } from "@/lib/areas/normalizeAreaCode";
import { MOCK_DROPS } from "@/lib/drops/mockDrops";
import { dropRowToMockDrop, type DropRow } from "@/lib/drops/types";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";

const querySchema = z.object({
  areaCode: z.string().optional(),
  category: z.string().optional(),
  includeSoldOut: z.coerce.boolean().optional().default(false),
});

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`drops:${ip}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    areaCode: searchParams.get("areaCode") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    includeSoldOut: searchParams.get("includeSoldOut") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_query" }, { status: 400 });
  }

  const hubArea = toHubAreaCode(parsed.data.areaCode) ?? "Shibuya-ku";
  const client = getSupabaseAnonServerClient();

  if (client) {
    const { data, error } = await client.rpc("get_drops_within_radius", {
      p_area_code: hubArea,
      p_category_key: parsed.data.category ?? null,
      p_include_sold_out: parsed.data.includeSoldOut,
      p_radius_meters: 10000,
    });

    if (!error && Array.isArray(data) && data.length) {
      return NextResponse.json({
        ok: true,
        mode: "live",
        drops: (data as DropRow[]).map(dropRowToMockDrop),
      });
    }

    let q = client.from("drops").select("*").neq("stock_status", "ended").limit(24);
    if (parsed.data.category) q = q.eq("category_key", parsed.data.category);
    if (!parsed.data.includeSoldOut) q = q.neq("stock_status", "sold_out");
    const { data: rows } = await q;
    if (rows?.length) {
      return NextResponse.json({
        ok: true,
        mode: "live",
        drops: (rows as DropRow[]).map(dropRowToMockDrop),
      });
    }
  }

  return NextResponse.json({ ok: true, mode: "mock", drops: MOCK_DROPS });
}
