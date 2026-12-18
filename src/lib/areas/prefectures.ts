export type PrefectureCode = "TOKYO" | "KANAGAWA" | "CHIBA" | "SAITAMA";

export const DROP_PREFECTURES: PrefectureCode[] = [
  "TOKYO",
  "KANAGAWA",
  "CHIBA",
  "SAITAMA",
];

export const PREFECTURE_LABELS: Record<
  PrefectureCode,
  { ja: string; en: string; ko: string }
> = {
  TOKYO: { ja: "東京都", en: "Tokyo", ko: "도쿄도" },
  KANAGAWA: { ja: "神奈川県", en: "Kanagawa", ko: "가나가와현" },
  CHIBA: { ja: "千葉県", en: "Chiba", ko: "치바현" },
  SAITAMA: { ja: "埼玉県", en: "Saitama", ko: "사이타마현" },
};

export interface LiveAreaRow {
  code: string;
  prefectureCode: PrefectureCode;
  areaType: string;
  nameJa: string;
  nameEn: string;
  nameKo: string;
}
