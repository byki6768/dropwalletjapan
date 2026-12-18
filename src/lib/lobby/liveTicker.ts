export interface TickerItem {
  id: string;
  labelJa: string;
  labelEn: string;
  labelKo: string;
  /** Minutes until open; negative = already live for |n| minutes. */
  minutesOffset: number;
}

export const LIVE_TICKER_ITEMS: TickerItem[] = [
  {
    id: "shibuya-parco",
    labelJa: "LIVE · 渋谷PARCO ポップアップ",
    labelEn: "LIVE · Shibuya PARCO Pop-up",
    labelKo: "LIVE · 시부야 PARCO 팝업",
    minutesOffset: -14,
  },
  {
    id: "harajuku-collab",
    labelJa: "D-0 02:14:09 · 原宿限定コラボ",
    labelEn: "D-0 02:14:09 · Harajuku Limited Collab",
    labelKo: "D-0 02:14:09 · 하라주쿠 한정 콜라보",
    minutesOffset: 134,
  },
  {
    id: "lawson-drop",
    labelJa: "まもなく · ローソン季節スイーツ",
    labelEn: "Soon · Lawson seasonal sweets",
    labelKo: "곧 · 로손 시즌 디저트",
    minutesOffset: 48,
  },
  {
    id: "sneaker-raffle",
    labelJa: "抽選締切 · 新宿スニーカー抽選",
    labelEn: "Raffle closing · Shinjuku sneaker draw",
    labelKo: "추첨 마감 · 신주쿠 스니커즈 추첨",
    minutesOffset: 95,
  },
];

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
