import { NextResponse } from "next/server";
import { TOKYO_AREAS } from "@/lib/areas/tokyoAreas";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`areas:${ip}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const client = getSupabaseAnonServerClient();
  if (client) {
    const { data, error } = await client
      .from("tokyo_areas")
      .select("code,area_type,name_ja,name_en,name_ko,latitude,longitude")
      .eq("picker_visible", true)
      .order("name_ja");

    if (!error && data?.length) {
      return NextResponse.json({ ok: true, mode: "live", areas: data });
    }
  }

  return NextResponse.json({
    ok: true,
    mode: "mock",
    areas: TOKYO_AREAS.map((a) => ({
      code: a.code,
      area_type: a.kind,
      name_ja: a.nameJa,
      name_en: a.nameEn,
      name_ko: a.nameKo,
      latitude: null,
      longitude: null,
    })),
  });
}
