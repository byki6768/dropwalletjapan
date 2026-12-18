import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checklistForLang,
  matchDropsLocally,
} from "@/lib/drops/questMatch";
import type { MockDrop } from "@/lib/drops/mockDrops";
import { rankDropsWithGemini } from "@/lib/gemini/questRank";
import { clientIp, rateLimit } from "@/lib/rateLimit";

const schema = z.object({
  category: z
    .enum([
      "tokyo_popups",
      "character_collabs",
      "sneakers",
      "konbini",
      "beauty",
      "free_exhibitions",
    ])
    .nullable()
    .optional(),
  areaCode: z.string().nullable().optional(),
  prefectureCode: z
    .enum(["TOKYO", "KANAGAWA", "CHIBA", "SAITAMA"])
    .nullable()
    .optional(),
  hype: z.number().min(0).max(100).default(55),
  lang: z.enum(["ja", "en", "ko"]).default("ja"),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`quest:${ip}`, 20, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const input = {
    category: parsed.data.category ?? null,
    areaCode: parsed.data.areaCode ?? null,
    prefectureCode: parsed.data.prefectureCode ?? "TOKYO",
    hype: parsed.data.hype,
    lang: parsed.data.lang,
  };

  try {
    const local = await matchDropsLocally(input);
    let drops: MockDrop[] = local.drops;
    let checklist = checklistForLang(input.lang);
    let mode: "gemini" | "live" | "mock" = local.mode;
    let usedModel: string | undefined;

    const gemini = await rankDropsWithGemini(drops, input);
    if (gemini) {
      const byId = new Map(drops.map((d) => [d.id, d]));
      const ordered = gemini.dropIds
        .map((id) => byId.get(id))
        .filter((d): d is MockDrop => Boolean(d));
      const rest = drops.filter((d) => !gemini.dropIds.includes(d.id));
      drops = [...ordered, ...rest].slice(0, 12);
      checklist = gemini.checklist;
      mode = "gemini";
      usedModel = gemini.model;
    }

    return NextResponse.json({
      ok: true,
      mode,
      model: usedModel ?? null,
      drops,
      checklist,
    });
  } catch (error) {
    return NextResponse.json({
      ok: true,
      mode: "mock",
      drops: [],
      checklist: checklistForLang(input.lang),
      message: error instanceof Error ? error.message : "unknown",
    });
  }
}
