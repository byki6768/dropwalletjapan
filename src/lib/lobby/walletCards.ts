export type WalletCardId =
  | "lucky_drop"
  | "tokyo_popups"
  | "character_collabs"
  | "sneakers"
  | "konbini"
  | "beauty"
  | "free_exhibitions";

export interface WalletCardDef {
  id: WalletCardId;
  order: number;
  seal: string;
  gradientFrom: string;
  gradientTo: string;
  titleKey: string;
  subtitleJa: string;
  subtitleEn: string;
  subtitleKo: string;
  livePill?: boolean;
}

export const WALLET_CARDS: WalletCardDef[] = [
  {
    id: "lucky_drop",
    order: 1,
    seal: "GACHA",
    gradientFrom: "#FF5E6C",
    gradientTo: "#FF7A2F",
    titleKey: "lobby.card01",
    subtitleJa: "今日のターゲットを抽選",
    subtitleEn: "Spin today's hunting target",
    subtitleKo: "오늘의 헌팅 타겟 추첨",
    livePill: true,
  },
  {
    id: "tokyo_popups",
    order: 2,
    seal: "POP-UP",
    gradientFrom: "#EC4899",
    gradientTo: "#8B5CF6",
    titleKey: "lobby.card02",
    subtitleJa: "渋谷・原宿・新宿",
    subtitleEn: "Shibuya · Harajuku · Shinjuku",
    subtitleKo: "시부야·하라주쿠·신주쿠",
    livePill: true,
  },
  {
    id: "character_collabs",
    order: 3,
    seal: "COLLAB",
    gradientFrom: "#F59E0B",
    gradientTo: "#EF4444",
    titleKey: "lobby.card03",
    subtitleJa: "サンリオ・ちいかわ・ジブリ",
    subtitleEn: "Sanrio · Chiikawa · Ghibli",
    subtitleKo: "산리오·치이카와·지브리",
  },
  {
    id: "sneakers",
    order: 4,
    seal: "DROP",
    gradientFrom: "#2563EB",
    gradientTo: "#06B6D4",
    titleKey: "lobby.card04",
    subtitleJa: "抽選・先着の限定スニーカー",
    subtitleEn: "Raffle & FCFS limited kicks",
    subtitleKo: "추첨·선착순 한정 스니커즈",
  },
  {
    id: "konbini",
    order: 5,
    seal: "KONBINI",
    gradientFrom: "#10B981",
    gradientTo: "#059669",
    titleKey: "lobby.card05",
    subtitleJa: "セブン・ローソン・スタバJP",
    subtitleEn: "7-Eleven · Lawson · Starbucks JP",
    subtitleKo: "세븐·로손·스타벅스 JP",
    livePill: true,
  },
  {
    id: "beauty",
    order: 6,
    seal: "LIMITED",
    gradientFrom: "#F472B6",
    gradientTo: "#FB7185",
    titleKey: "lobby.card06",
    subtitleJa: "ロフト・百貨店の限定コスメ",
    subtitleEn: "Loft & department exclusives",
    subtitleKo: "로프트·백화점 한정 코스메",
  },
  {
    id: "free_exhibitions",
    order: 7,
    seal: "WALK-IN",
    gradientFrom: "#6366F1",
    gradientTo: "#3B82F6",
    titleKey: "lobby.card07",
    subtitleJa: "予約不要の無料展示",
    subtitleEn: "Free walk-in exhibitions",
    subtitleKo: "예약 불필요 무료 전시",
  },
];

export const DEFAULT_CARD_ORDER: WalletCardId[] = WALLET_CARDS.map((c) => c.id);

const CARD_MAP = Object.fromEntries(
  WALLET_CARDS.map((card) => [card.id, card]),
) as Record<WalletCardId, WalletCardDef>;

const VALID = new Set<string>(DEFAULT_CARD_ORDER);

export function sanitizeCardOrder(order: unknown): WalletCardId[] {
  if (!Array.isArray(order)) return [...DEFAULT_CARD_ORDER];
  const seen = new Set<WalletCardId>();
  const next: WalletCardId[] = [];
  for (const id of order) {
    if (typeof id !== "string" || !VALID.has(id)) continue;
    const cardId = id as WalletCardId;
    if (seen.has(cardId)) continue;
    seen.add(cardId);
    next.push(cardId);
  }
  for (const id of DEFAULT_CARD_ORDER) {
    if (!seen.has(id)) next.push(id);
  }
  return next;
}

export function getWalletCard(id: WalletCardId | null | undefined): WalletCardDef {
  if (!id) return WALLET_CARDS[0];
  return CARD_MAP[id] ?? WALLET_CARDS[0];
}

/** Categories that gacha can land on (excludes lucky_drop itself). */
export const GACHA_TARGETS: WalletCardId[] = DEFAULT_CARD_ORDER.filter(
  (id) => id !== "lucky_drop",
);
