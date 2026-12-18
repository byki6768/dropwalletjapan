import { MOCK_DROPS, type MockDrop } from "@/lib/drops/mockDrops";
import { dropRowToMockDrop, type DropRow } from "@/lib/drops/types";
import { toHubAreaCode } from "@/lib/areas/normalizeAreaCode";
import type { PrefectureCode } from "@/lib/areas/prefectures";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";
import type { WalletCardId } from "@/lib/lobby/walletCards";

export type QuestMatchInput = {
  category: Exclude<WalletCardId, "lucky_drop"> | null;
  areaCode: string | null;
  prefectureCode?: PrefectureCode | null;
  hype: number;
  lang: "ja" | "en" | "ko";
};

export function checklistForLang(lang: "ja" | "en" | "ko") {
  if (lang === "en") {
    return ["Check release window", "Confirm entry method", "Plan 10km route"];
  }
  if (lang === "ko") {
    return ["오픈 시간 확인", "입장 방식 확인", "10km 동선 계획"];
  }
  return ["発売時間を確認", "入場方式を確認", "10km圏のルートを組む"];
}

const PREF_AREA_HINTS: Record<PrefectureCode, string[]> = {
  TOKYO: ["-ku", "shibuya", "shinjuku", "minato", "musashino", "mitaka"],
  KANAGAWA: ["yokohama", "kawasaki", "kamakura", "fujisawa", "sagamihara"],
  CHIBA: ["chiba", "funabashi", "urayasu", "kashiwa", "matsudo"],
  SAITAMA: ["saitama", "kawaguchi", "kawagoe", "tokorozawa", "koshigaya"],
};

function filterMock(input: QuestMatchInput): MockDrop[] {
  let drops = [...MOCK_DROPS];
  if (input.category) {
    drops = drops.filter((d) => d.category === input.category);
  }
  if (input.areaCode) {
    const hub = toHubAreaCode(input.areaCode)?.toLowerCase() ?? "";
    const short = input.areaCode.toLowerCase();
    drops = drops.filter((d) => {
      const code = d.areaCode.toLowerCase();
      return (
        code === short ||
        code === hub ||
        code.includes(short.replace(/-ku|-shi/g, "")) ||
        hub.includes(code)
      );
    });
  } else if (input.prefectureCode) {
    const hints = PREF_AREA_HINTS[input.prefectureCode];
    drops = drops.filter((d) => {
      const code = d.areaCode.toLowerCase();
      return hints.some((h) => code.includes(h.toLowerCase()));
    });
  }
  drops.sort((a, b) => {
    const rank = (s: MockDrop["stockStatus"]) =>
      s === "live" ? 0 : s === "low_stock" ? 1 : s === "upcoming" ? 2 : 3;
    return rank(a.stockStatus) - rank(b.stockStatus);
  });
  return drops.slice(0, 12);
}

async function areaCodesForPrefecture(
  client: NonNullable<ReturnType<typeof getSupabaseAnonServerClient>>,
  pref: PrefectureCode,
): Promise<string[]> {
  const { data } = await client
    .from("tokyo_areas")
    .select("code")
    .eq("prefecture_code", pref)
    .eq("picker_visible", true);
  return (data ?? []).map((r) => r.code as string);
}

export async function matchDropsLocally(
  input: QuestMatchInput,
): Promise<{ drops: MockDrop[]; mode: "live" | "mock" }> {
  const client = getSupabaseAnonServerClient();
  const hubArea = toHubAreaCode(input.areaCode);
  const pref = input.prefectureCode ?? "TOKYO";

  if (client) {
    try {
      if (hubArea) {
        const { data, error } = await client.rpc("get_drops_within_radius", {
          p_area_code: hubArea,
          p_category_key: input.category,
          p_include_sold_out: false,
          p_radius_meters: 10000,
        });
        if (!error && Array.isArray(data) && data.length > 0) {
          return {
            drops: (data as DropRow[]).map(dropRowToMockDrop).slice(0, 12),
            mode: "live",
          };
        }
      }

      let query = client
        .from("drops")
        .select("*")
        .neq("stock_status", "ended")
        .order("release_at", { ascending: true })
        .limit(12);
      if (input.category) query = query.eq("category_key", input.category);

      if (hubArea) {
        query = query.eq("tokyo_area_code", hubArea);
      } else {
        const codes = await areaCodesForPrefecture(client, pref);
        if (codes.length) {
          query = query.in("tokyo_area_code", codes);
        }
      }

      const { data: rows } = await query;
      if (rows?.length) {
        return {
          drops: (rows as DropRow[]).map(dropRowToMockDrop),
          mode: "live",
        };
      }
    } catch {
      /* mock fallback */
    }
  }

  return { drops: filterMock(input), mode: "mock" };
}
