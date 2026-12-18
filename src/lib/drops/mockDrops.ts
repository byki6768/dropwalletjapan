import type { WalletCardId } from "@/lib/lobby/walletCards";
import type { AreaScope, TimeframeChip } from "@/store/useAppStore";

export type EntryMethod =
  | "raffle"
  | "fcfs"
  | "numbered_ticket"
  | "booking"
  | "walk_in";

export type StockStatus = "live" | "upcoming" | "low_stock" | "sold_out";

export interface MockDrop {
  id: string;
  category: Exclude<WalletCardId, "lucky_drop">;
  brandJa: string;
  brandEn: string;
  brandKo: string;
  titleJa: string;
  titleEn: string;
  titleKo: string;
  areaCode: string;
  areaJa: string;
  areaEn: string;
  areaKo: string;
  distanceKm: number;
  lat: number;
  lng: number;
  priceMinJpy: number;
  priceMaxJpy: number;
  entryMethod: EntryMethod;
  stockStatus: StockStatus;
  releaseAt: string;
  endsAt: string;
  summaryJa: string;
  summaryEn: string;
  summaryKo: string;
}

/** Approximate Tokyo area centroids for OSM pins. */
export const AREA_COORDS: Record<string, { lat: number; lng: number }> = {
  shibuya: { lat: 35.6618, lng: 139.7041 },
  shinjuku: { lat: 35.6938, lng: 139.7034 },
  minato: { lat: 35.6581, lng: 139.7514 },
  chuo: { lat: 35.6702, lng: 139.772 },
  chiyoda: { lat: 35.6938, lng: 139.7536 },
  musashino: { lat: 35.7177, lng: 139.566 },
  mitaka: { lat: 35.6835, lng: 139.5597 },
};

const hoursFromNow = (h: number) =>
  new Date(Date.now() + h * 60 * 60 * 1000).toISOString();

export const MOCK_DROPS: MockDrop[] = [
  {
    id: "drop-shibuya-parco-chiikawa",
    category: "tokyo_popups",
    brandJa: "ちいかわ × PARCO",
    brandEn: "Chiikawa × PARCO",
    brandKo: "치이카와 × PARCO",
    titleJa: "渋谷PARCO 期間限定ポップアップ",
    titleEn: "Shibuya PARCO Limited Pop-up",
    titleKo: "시부야 PARCO 기간한정 팝업",
    areaCode: "shibuya",
    areaJa: "渋谷区",
    areaEn: "Shibuya-ku",
    areaKo: "시부야구",
    distanceKm: 0.4,
    lat: 35.6618,
    lng: 139.7041,
    priceMinJpy: 800,
    priceMaxJpy: 4500,
    entryMethod: "numbered_ticket",
    stockStatus: "live",
    releaseAt: hoursFromNow(-2),
    endsAt: hoursFromNow(46),
    summaryJa: "整理券は朝10時配布。平日でも行列注意。",
    summaryEn: "Numbered tickets from 10:00. Expect queues even on weekdays.",
    summaryKo: "정리권은 오전 10시 배포. 평일에도 대기 주의.",
  },
  {
    id: "drop-harajuku-sanrio",
    category: "character_collabs",
    brandJa: "サンリオ",
    brandEn: "Sanrio",
    brandKo: "산리오",
    titleJa: "原宿ラフォーレ サンリオ限定",
    titleEn: "Harajuku Laforet Sanrio Limited",
    titleKo: "하라주쿠 라포레 산리오 한정",
    areaCode: "shibuya",
    areaJa: "渋谷区・原宿",
    areaEn: "Harajuku",
    areaKo: "하라주쿠",
    distanceKm: 1.2,
    lat: 35.6618,
    lng: 139.7041,
    priceMinJpy: 1200,
    priceMaxJpy: 6800,
    entryMethod: "fcfs",
    stockStatus: "low_stock",
    releaseAt: hoursFromNow(-5),
    endsAt: hoursFromNow(20),
    summaryJa: "先着順。人気SKUは午後に品薄。",
    summaryEn: "FCFS. Popular SKUs thin out by afternoon.",
    summaryKo: "선착순. 인기 SKU는 오후에 품절 임박.",
  },
  {
    id: "drop-shinjuku-sneaker",
    category: "sneakers",
    brandJa: "Nike Tokyo",
    brandEn: "Nike Tokyo",
    brandKo: "Nike Tokyo",
    titleJa: "新宿 抽選スニーカードロップ",
    titleEn: "Shinjuku Raffle Sneaker Drop",
    titleKo: "신주쿠 추첨 스니커즈 드롭",
    areaCode: "shinjuku",
    areaJa: "新宿区",
    areaEn: "Shinjuku-ku",
    areaKo: "신주쿠구",
    distanceKm: 2.1,
    lat: 35.6938,
    lng: 139.7034,
    priceMinJpy: 18900,
    priceMaxJpy: 24900,
    entryMethod: "raffle",
    stockStatus: "upcoming",
    releaseAt: hoursFromNow(18),
    endsAt: hoursFromNow(42),
    summaryJa: "事前抽選。JST 20:00 締切。サイズ要確認。",
    summaryEn: "Online raffle. Closes 20:00 JST. Check size notes.",
    summaryKo: "사전추첨. JST 20:00 마감. 사이즈 확인 필수.",
  },
  {
    id: "drop-lawson-matcha",
    category: "konbini",
    brandJa: "ローソン",
    brandEn: "Lawson",
    brandKo: "로손",
    titleJa: "ローソン 季節抹茶スイーツ",
    titleEn: "Lawson Seasonal Matcha Sweets",
    titleKo: "로손 시즌 말차 디저트",
    areaCode: "shinjuku",
    areaJa: "都内各店",
    areaEn: "Tokyo stores",
    areaKo: "도쿄 각 점",
    distanceKm: 0.3,
    lat: 35.6938,
    lng: 139.7034,
    priceMinJpy: 198,
    priceMaxJpy: 420,
    entryMethod: "walk_in",
    stockStatus: "live",
    releaseAt: hoursFromNow(-30),
    endsAt: hoursFromNow(72),
    summaryJa: "自由入場。店舗により売り切れ差あり。",
    summaryEn: "Walk-in. Stock varies by store.",
    summaryKo: "자유입장. 점포별 재고 편차 있음.",
  },
  {
    id: "drop-loft-beauty",
    category: "beauty",
    brandJa: "LOFT",
    brandEn: "LOFT",
    brandKo: "LOFT",
    titleJa: "銀座ロフト 限定コスメ",
    titleEn: "Ginza LOFT Limited Cosmetics",
    titleKo: "긴자 LOFT 한정 코스메",
    areaCode: "chuo",
    areaJa: "中央区・銀座",
    areaEn: "Ginza",
    areaKo: "긴자",
    distanceKm: 3.4,
    lat: 35.6702,
    lng: 139.772,
    priceMinJpy: 2500,
    priceMaxJpy: 9800,
    entryMethod: "booking",
    stockStatus: "upcoming",
    releaseAt: hoursFromNow(40),
    endsAt: hoursFromNow(120),
    summaryJa: "事前予約枠あり。当日枠は残数少。",
    summaryEn: "Advance booking preferred. Walk-up slots limited.",
    summaryKo: "사전예약 권장. 당일 잔여 적음.",
  },
  {
    id: "drop-free-gallery",
    category: "free_exhibitions",
    brandJa: "21_21 DESIGN SIGHT",
    brandEn: "21_21 DESIGN SIGHT",
    brandKo: "21_21 DESIGN SIGHT",
    titleJa: "六本木 無料デザイン展示",
    titleEn: "Roppongi Free Design Exhibition",
    titleKo: "롯폰기 무료 디자인 전시",
    areaCode: "minato",
    areaJa: "港区・六本木",
    areaEn: "Roppongi",
    areaKo: "롯폰기",
    distanceKm: 4.0,
    lat: 35.6581,
    lng: 139.7514,
    priceMinJpy: 0,
    priceMaxJpy: 0,
    entryMethod: "walk_in",
    stockStatus: "live",
    releaseAt: hoursFromNow(-48),
    endsAt: hoursFromNow(200),
    summaryJa: "自由入場。混雑時は入場制限の場合あり。",
    summaryEn: "Walk-in. Capacity limits on busy days.",
    summaryKo: "자유입장. 혼잡 시 입장 제한 가능.",
  },
  {
    id: "drop-akihabara-gacha",
    category: "character_collabs",
    brandJa: "ガチャポンのデパート",
    brandEn: "Gachapon Department",
    brandKo: "가챠폰 백화점",
    titleJa: "秋葉原 限定ガチャコーナー",
    titleEn: "Akihabara Limited Gacha Corner",
    titleKo: "아키하바라 한정 가챠 코너",
    areaCode: "chiyoda",
    areaJa: "千代田区・秋葉原",
    areaEn: "Akihabara",
    areaKo: "아키하바라",
    distanceKm: 5.2,
    lat: 35.6938,
    lng: 139.7536,
    priceMinJpy: 400,
    priceMaxJpy: 800,
    entryMethod: "walk_in",
    stockStatus: "live",
    releaseAt: hoursFromNow(-10),
    endsAt: hoursFromNow(90),
    summaryJa: "カプセル在庫は日替わり。完売機あり。",
    summaryEn: "Capsule stock rotates daily. Some machines sell out.",
    summaryKo: "캡슐 재고 일별 교체. 일부 기기 품절.",
  },
  {
    id: "drop-soldout-cafe",
    category: "tokyo_popups",
    brandJa: "限定カフェ",
    brandEn: "Limited Cafe",
    brandKo: "한정 카페",
    titleJa: "表参道 コラボカフェ（整理券終了）",
    titleEn: "Omotesando Collab Cafe (Tickets Ended)",
    titleKo: "오모테산도 콜라보 카페 (정리권 종료)",
    areaCode: "minato",
    areaJa: "港区・表参道",
    areaEn: "Omotesando",
    areaKo: "오모테산도",
    distanceKm: 1.8,
    lat: 35.6581,
    lng: 139.7514,
    priceMinJpy: 1500,
    priceMaxJpy: 3200,
    entryMethod: "numbered_ticket",
    stockStatus: "sold_out",
    releaseAt: hoursFromNow(-8),
    endsAt: hoursFromNow(4),
    summaryJa: "本日の整理券配布終了。翌日再チャレンジ。",
    summaryEn: "Today's tickets ended. Try again tomorrow.",
    summaryKo: "오늘 정리권 배포 종료. 내일 재도전.",
  },
  {
    id: "drop-yokohama-parco",
    category: "tokyo_popups",
    brandJa: "横浜PARCO",
    brandEn: "Yokohama PARCO",
    brandKo: "요코하마 PARCO",
    titleJa: "横浜PARCO 期間限定ポップアップ",
    titleEn: "Yokohama PARCO Limited Pop-up",
    titleKo: "요코하마 PARCO 기간한정 팝업",
    areaCode: "Yokohama-shi",
    areaJa: "横浜市",
    areaEn: "Yokohama",
    areaKo: "요코하마시",
    distanceKm: 28,
    lat: 35.4657,
    lng: 139.6225,
    priceMinJpy: 1000,
    priceMaxJpy: 5800,
    entryMethod: "numbered_ticket",
    stockStatus: "live",
    releaseAt: hoursFromNow(-3),
    endsAt: hoursFromNow(120),
    summaryJa: "みなとみらい徒歩圏。整理券は朝配布。",
    summaryEn: "Near Minato Mirai. Morning numbered tickets.",
    summaryKo: "미나토미라이 도보권. 오전 정리권.",
  },
  {
    id: "drop-chiba-konbini",
    category: "konbini",
    brandJa: "ローソン千葉",
    brandEn: "Lawson Chiba",
    brandKo: "로손 치바",
    titleJa: "千葉市 コンビニ限定スイーツ",
    titleEn: "Chiba City Konbini Limited Sweets",
    titleKo: "치바시 편의점 한정 스위츠",
    areaCode: "Chiba-shi",
    areaJa: "千葉市",
    areaEn: "Chiba",
    areaKo: "치바시",
    distanceKm: 40,
    lat: 35.6074,
    lng: 140.1065,
    priceMinJpy: 180,
    priceMaxJpy: 450,
    entryMethod: "walk_in",
    stockStatus: "live",
    releaseAt: hoursFromNow(-6),
    endsAt: hoursFromNow(48),
    summaryJa: "県内店舗で順次入荷。",
    summaryEn: "Rolling stock across prefecture stores.",
    summaryKo: "현내 매장 순차 입고.",
  },
  {
    id: "drop-saitama-sneakers",
    category: "sneakers",
    brandJa: "大宮スニーカー",
    brandEn: "Omiya Sneakers",
    brandKo: "오미야 스니커즈",
    titleJa: "さいたま 抽選スニーカードロップ",
    titleEn: "Saitama Raffled Sneaker Drop",
    titleKo: "사이타마 추첨 스니커 드롭",
    areaCode: "Saitama-shi",
    areaJa: "さいたま市",
    areaEn: "Saitama",
    areaKo: "사이타마시",
    distanceKm: 30,
    lat: 35.9061,
    lng: 139.6235,
    priceMinJpy: 12000,
    priceMaxJpy: 28000,
    entryMethod: "raffle",
    stockStatus: "upcoming",
    releaseAt: hoursFromNow(48),
    endsAt: hoursFromNow(240),
    summaryJa: "オンライン抽選＋店頭受け取り。",
    summaryEn: "Online raffle + in-store pickup.",
    summaryKo: "온라인 추첨 + 매장 수령.",
  },
];

export function formatJpyRange(min: number, max: number) {
  if (min === 0 && max === 0) return "¥0 (FREE)";
  if (min === max) return `¥${min.toLocaleString()}`;
  return `¥${min.toLocaleString()}–¥${max.toLocaleString()}`;
}

export function filterMockDrops(input: {
  category: WalletCardId | null;
  hypeEnergy: number;
  timeframe: TimeframeChip;
  areaScope: AreaScope;
  tokyoAreaCode: string | null;
}): MockDrop[] {
  const category =
    input.category && input.category !== "lucky_drop"
      ? input.category
      : null;

  let list = MOCK_DROPS.filter((drop) => {
    if (category && drop.category !== category) return false;
    if (input.tokyoAreaCode && drop.areaCode !== input.tokyoAreaCode) {
      // Soft filter: keep nearby if exact miss for demo richness
      if (input.areaScope !== "all") return false;
    }
    if (input.areaScope === "cities") {
      const cityCodes = new Set([
        "musashino",
        "mitaka",
        "fuchu",
        "tachikawa",
        "hachioji",
        "machida",
        "chofu",
      ]);
      // Prefer city-tagged; still allow ward drops when hunting suburbs inclusively
      if (cityCodes.has(drop.areaCode)) return true;
    }

    const avg = (drop.priceMinJpy + drop.priceMaxJpy) / 2;
    if (input.hypeEnergy <= 30 && avg > 2500) return false;
    if (input.hypeEnergy >= 80 && avg < 3000 && drop.entryMethod === "walk_in") {
      // Keep one free/walk-in for balance
      if (drop.priceMaxJpy > 0) return avg >= 1500;
    }

    const release = new Date(drop.releaseAt).getTime();
    const ends = new Date(drop.endsAt).getTime();
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    switch (input.timeframe) {
      case "now":
        return drop.stockStatus === "live" || drop.stockStatus === "low_stock";
      case "weekend":
        return ends - now < 3 * day;
      case "upcoming":
        return release - now > 0 && release - now < 7 * day;
      case "ending":
        return ends - now > 0 && ends - now < 1.5 * day;
      case "trip":
        return true;
      case "ai":
      default:
        return drop.stockStatus !== "sold_out" || Math.random() > 0.7;
    }
  });

  if (!list.length) {
    list = MOCK_DROPS.filter((d) => d.stockStatus !== "sold_out").slice(0, 5);
  }

  return list.slice(0, 8);
}
