import { NextResponse } from "next/server";
import {
  DROP_PREFECTURES,
  PREFECTURE_LABELS,
  type LiveAreaRow,
  type PrefectureCode,
} from "@/lib/areas/prefectures";
import { TOKYO_AREAS } from "@/lib/areas/tokyoAreas";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";

function mapRow(row: {
  code: string;
  prefecture_code: string | null;
  area_type: string | null;
  name_ja: string;
  name_en: string | null;
  name_ko: string | null;
}): LiveAreaRow | null {
  const pref = (row.prefecture_code ?? "TOKYO") as PrefectureCode;
  if (!DROP_PREFECTURES.includes(pref)) return null;
  return {
    code: row.code,
    prefectureCode: pref,
    areaType: row.area_type || "city",
    nameJa: row.name_ja,
    nameEn: row.name_en || row.name_ja,
    nameKo: row.name_ko || row.name_ja,
  };
}

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`areas:${ip}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const prefParam = searchParams.get("prefecture");
  const prefecture =
    prefParam && DROP_PREFECTURES.includes(prefParam as PrefectureCode)
      ? (prefParam as PrefectureCode)
      : null;
  const scope = searchParams.get("scope"); // all | wards | cities

  const client = getSupabaseAnonServerClient();
  if (client) {
    let query = client
      .from("tokyo_areas")
      .select(
        "code,prefecture_code,area_type,name_ja,name_en,name_ko,picker_visible",
      )
      .eq("picker_visible", true)
      .in("prefecture_code", DROP_PREFECTURES)
      .order("name_ja");

    if (prefecture) {
      query = query.eq("prefecture_code", prefecture);
    }

    const { data, error } = await query;
    if (!error && data?.length) {
      let areas = data
        .map(mapRow)
        .filter((row): row is LiveAreaRow => Boolean(row));

      if (scope === "wards") {
        areas = areas.filter((a) => a.areaType === "ward");
      } else if (scope === "cities") {
        areas = areas.filter((a) => a.areaType === "city");
      }

      return NextResponse.json({
        ok: true,
        mode: "live",
        prefectures: DROP_PREFECTURES.map((code) => ({
          code,
          ...PREFECTURE_LABELS[code],
        })),
        areas,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    mode: "mock",
    prefectures: DROP_PREFECTURES.map((code) => ({
      code,
      ...PREFECTURE_LABELS[code],
    })),
    areas: TOKYO_AREAS.map((a) => ({
      code: a.code,
      prefectureCode: "TOKYO" as const,
      areaType: a.kind,
      nameJa: a.nameJa,
      nameEn: a.nameEn,
      nameKo: a.nameKo,
    })),
  });
}
