import type { EntryMethod, MockDrop, StockStatus } from "@/lib/drops/mockDrops";

export type DropRow = {
  id: string;
  title_ja: string;
  title_en: string | null;
  title_ko: string | null;
  brand_ja: string | null;
  brand_en: string | null;
  brand_ko: string | null;
  category_key: string;
  tokyo_area_code: string | null;
  venue_name_ja: string | null;
  source_url: string;
  official_image_url: string | null;
  entry_method: string;
  stock_status: string;
  price_min_jpy: number | null;
  price_max_jpy: number | null;
  release_at: string | null;
  ends_at: string | null;
  latitude: number | null;
  longitude: number | null;
  distance_meters?: number | null;
  summary_ja?: string | null;
  summary_en?: string | null;
  summary_ko?: string | null;
};

const ENTRY: EntryMethod[] = [
  "raffle",
  "fcfs",
  "numbered_ticket",
  "booking",
  "walk_in",
];

const STOCK: StockStatus[] = ["live", "upcoming", "low_stock", "sold_out"];

function asEntry(v: string): EntryMethod {
  if (v === "reservation") return "booking";
  return (ENTRY.includes(v as EntryMethod) ? v : "walk_in") as EntryMethod;
}

function asStock(v: string): StockStatus {
  return (STOCK.includes(v as StockStatus) ? v : "upcoming") as StockStatus;
}

export function dropRowToMockDrop(row: DropRow): MockDrop {
  const distanceKm =
    typeof row.distance_meters === "number"
      ? Math.round((row.distance_meters / 1000) * 10) / 10
      : 0;
  return {
    id: row.id,
    category: (row.category_key as MockDrop["category"]) || "tokyo_popups",
    brandJa: row.brand_ja ?? "",
    brandEn: row.brand_en ?? row.brand_ja ?? "",
    brandKo: row.brand_ko ?? row.brand_ja ?? "",
    titleJa: row.title_ja,
    titleEn: row.title_en ?? row.title_ja,
    titleKo: row.title_ko ?? row.title_ja,
    areaCode: row.tokyo_area_code ?? "",
    areaJa: row.venue_name_ja ?? row.tokyo_area_code ?? "",
    areaEn: row.tokyo_area_code ?? "",
    areaKo: row.tokyo_area_code ?? "",
    distanceKm,
    lat: row.latitude ?? 35.6618,
    lng: row.longitude ?? 139.7041,
    priceMinJpy: Number(row.price_min_jpy ?? 0),
    priceMaxJpy: Number(row.price_max_jpy ?? 0),
    entryMethod: asEntry(row.entry_method),
    stockStatus: asStock(row.stock_status),
    releaseAt: row.release_at ?? new Date().toISOString(),
    endsAt: row.ends_at ?? new Date().toISOString(),
    summaryJa: row.summary_ja ?? "",
    summaryEn: row.summary_en ?? "",
    summaryKo: row.summary_ko ?? "",
  };
}
