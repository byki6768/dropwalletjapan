import { MOCK_DROPS, type MockDrop } from "@/lib/drops/mockDrops";
import { dropRowToMockDrop, type DropRow } from "@/lib/drops/types";
import { toHubAreaCode } from "@/lib/areas/normalizeAreaCode";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";
import type { WalletCardId } from "@/lib/lobby/walletCards";

export type QuestMatchInput = {
  category: Exclude<WalletCardId, "lucky_drop"> | null;
  areaCode: string | null;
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

function filterMock(input: QuestMatchInput): MockDrop[] {
  let drops = [...MOCK_DROPS];
  if (input.category) {
    drops = drops.filter((d) => d.category === input.category);
  }
  if (input.areaCode) {
    const hub = toHubAreaCode(input.areaCode)?.toLowerCase() ?? "";
    const short = input.areaCode.toLowerCase();
    drops = drops.filter(
      (d) =>
        d.areaCode.toLowerCase().includes(short) ||
        d.areaCode.toLowerCase() === hub.replace("-ku", "").replace("-shi", ""),
    );
  }
  // Higher hype → prefer live / low_stock first
  drops.sort((a, b) => {
    const rank = (s: MockDrop["stockStatus"]) =>
      s === "live" ? 0 : s === "low_stock" ? 1 : s === "upcoming" ? 2 : 3;
    return rank(a.stockStatus) - rank(b.stockStatus);
  });
  return drops.slice(0, 12);
}

export async function matchDropsLocally(
  input: QuestMatchInput,
): Promise<{ drops: MockDrop[]; mode: "live" | "mock" }> {
  const client = getSupabaseAnonServerClient();
  const hubArea = toHubAreaCode(input.areaCode) ?? "Shibuya-ku";

  if (client) {
    try {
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

      // Fallback: plain table read when RPC empty (e.g. no geo yet)
      let query = client
        .from("drops")
        .select("*")
        .neq("stock_status", "ended")
        .order("release_at", { ascending: true })
        .limit(12);
      if (input.category) query = query.eq("category_key", input.category);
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
