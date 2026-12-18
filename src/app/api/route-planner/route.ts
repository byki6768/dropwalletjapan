import { NextResponse } from "next/server";
import { z } from "zod";
import { generateWithFailover } from "@/lib/gemini/client";
import { MOCK_DROPS } from "@/lib/drops/mockDrops";
import { dropRowToMockDrop, type DropRow } from "@/lib/drops/types";
import { buildRouteCandidates } from "@/lib/maps/routePlanner";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";

const schema = z.object({
  dropIds: z.array(z.string()).min(1).max(8),
  lang: z.enum(["ja", "en", "ko"]).default("ja"),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`route:${ip}`, 20, 60_000).ok) {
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
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  let drops = MOCK_DROPS.filter((d) => parsed.data.dropIds.includes(d.id));

  const uuidIds = parsed.data.dropIds.filter((id) =>
    /^[0-9a-f-]{36}$/i.test(id),
  );
  if (uuidIds.length) {
    const client = getSupabaseAnonServerClient();
    if (client) {
      const { data } = await client.from("drops").select("*").in("id", uuidIds);
      if (data?.length) {
        drops = (data as DropRow[]).map(dropRowToMockDrop);
      }
    }
  }

  if (!drops.length) {
    drops = MOCK_DROPS.slice(0, 3);
  }

  const localCandidates = buildRouteCandidates(drops);

  const catalog = drops.map((d) => ({
    id: d.id,
    titleJa: d.titleJa,
    lat: d.lat,
    lng: d.lng,
    stayMinutes: 25,
  }));

  const gemini = await generateWithFailover({
    prompt: [
      "Build 1-5 non-repeating Tokyo pop-up walking/transit route candidates.",
      "Use ONLY the provided drop coordinates. Do not invent places.",
      'Return JSON: {"routes":[{"label":"...","orderedIds":["..."],"totalMinutes":0}]}',
      `Language: ${parsed.data.lang}`,
      `Drops: ${JSON.stringify(catalog)}`,
    ].join("\n"),
    responseMimeType: "application/json",
    temperature: 0.3,
  });

  if (gemini) {
    try {
      const parsedAi = JSON.parse(gemini.text) as {
        routes?: Array<{
          label?: string;
          orderedIds?: string[];
          totalMinutes?: number;
        }>;
      };
      const byId = new Map(drops.map((d) => [d.id, d]));
      const known = new Set(drops.map((d) => d.id));
      const routes = (parsedAi.routes ?? [])
        .map((r, i) => {
          const orderedIds = (r.orderedIds ?? []).filter((id) => known.has(id));
          if (orderedIds.length < 1) return null;
          const ordered = orderedIds
            .map((id) => byId.get(id))
            .filter(Boolean) as typeof drops;
          return {
            id: i + 1,
            title: r.label ?? `Candidate ${i + 1}`,
            stops: ordered.map((d) => ({
              name: d.titleEn,
              lat: d.lat,
              lng: d.lng,
              stayMin: 30,
            })),
            travelMin: r.totalMinutes ?? ordered.length * 35,
            mapsUrl: localCandidates[0]?.mapsUrl ?? "",
          };
        })
        .filter(Boolean)
        .slice(0, 5);

      if (routes.length) {
        return NextResponse.json({
          ok: true,
          mode: "gemini",
          model: gemini.model,
          routes,
        });
      }
    } catch {
      /* fall through */
    }
  }

  return NextResponse.json({
    ok: true,
    mode: "local",
    routes: localCandidates,
  });
}
