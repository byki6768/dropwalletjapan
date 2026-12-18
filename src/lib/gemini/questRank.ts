import { generateWithFailover } from "@/lib/gemini/client";
import type { MockDrop } from "@/lib/drops/mockDrops";
import {
  checklistForLang,
  type QuestMatchInput,
} from "@/lib/drops/questMatch";

export async function rankDropsWithGemini(
  drops: MockDrop[],
  input: QuestMatchInput,
): Promise<{ dropIds: string[]; checklist: string[]; model?: string } | null> {
  if (!drops.length) return null;

  const catalog = drops.slice(0, 20).map((d) => ({
    id: d.id,
    category: d.category,
    titleJa: d.titleJa,
    brandJa: d.brandJa,
    stockStatus: d.stockStatus,
    entryMethod: d.entryMethod,
    areaCode: d.areaCode,
    priceMinJpy: d.priceMinJpy,
    releaseAt: d.releaseAt,
  }));

  const prompt = [
    "You rank Kanto (Tokyo + Kanagawa/Chiba/Saitama) limited-edition drops for a street hunter.",
    "Never invent new drops. Only reorder the provided IDs.",
    'Return strict JSON: {"rankedIds":["..."],"checklist":["step1","step2","step3"]}',
    `Language for checklist: ${input.lang}`,
    `Hype 0-100: ${input.hype}`,
    `Category: ${input.category ?? "any"}`,
    `Prefecture: ${input.prefectureCode ?? "TOKYO"}`,
    `Area: ${input.areaCode ?? "any"}`,
    `Catalog: ${JSON.stringify(catalog)}`,
  ].join("\n");

  const result = await generateWithFailover({
    prompt,
    temperature: 0.2,
    responseMimeType: "application/json",
  });
  if (!result) return null;

  try {
    const parsed = JSON.parse(result.text) as {
      rankedIds?: string[];
      checklist?: string[];
    };
    const known = new Set(drops.map((d) => d.id));
    const rankedIds = (parsed.rankedIds ?? []).filter((id) => known.has(id));
    const checklist =
      Array.isArray(parsed.checklist) && parsed.checklist.length >= 3
        ? parsed.checklist.slice(0, 3)
        : checklistForLang(input.lang);

    return {
      dropIds: rankedIds.length ? rankedIds : drops.map((d) => d.id),
      checklist,
      model: result.model,
    };
  } catch {
    return null;
  }
}
