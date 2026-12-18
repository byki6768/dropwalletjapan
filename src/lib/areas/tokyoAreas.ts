export type AreaKind = "ward" | "city";

export interface TokyoArea {
  code: string;
  kind: AreaKind;
  nameJa: string;
  nameEn: string;
  nameKo: string;
}

/** Curated Tokyo 49-area subset for quick picker (wards + cities). */
export const TOKYO_AREAS: TokyoArea[] = [
  { code: "shibuya", kind: "ward", nameJa: "渋谷区", nameEn: "Shibuya", nameKo: "시부야구" },
  { code: "shibuya-ku", kind: "ward", nameJa: "渋谷区", nameEn: "Shibuya-ku", nameKo: "시부야구" },
  { code: "shinjuku", kind: "ward", nameJa: "新宿区", nameEn: "Shinjuku", nameKo: "신주쿠구" },
  { code: "minato", kind: "ward", nameJa: "港区", nameEn: "Minato", nameKo: "미나토구" },
  { code: "chuo", kind: "ward", nameJa: "中央区", nameEn: "Chuo", nameKo: "주오구" },
  { code: "chiyoda", kind: "ward", nameJa: "千代田区", nameEn: "Chiyoda", nameKo: "지요다구" },
  { code: "setagaya", kind: "ward", nameJa: "世田谷区", nameEn: "Setagaya", nameKo: "세타가야구" },
  { code: "meguro", kind: "ward", nameJa: "目黒区", nameEn: "Meguro", nameKo: "메구로구" },
  { code: "nakano", kind: "ward", nameJa: "中野区", nameEn: "Nakano", nameKo: "나카노구" },
  { code: "taito", kind: "ward", nameJa: "台東区", nameEn: "Taito", nameKo: "다이토구" },
  { code: "sumida", kind: "ward", nameJa: "墨田区", nameEn: "Sumida", nameKo: "스미다구" },
  { code: "bunkyo", kind: "ward", nameJa: "文京区", nameEn: "Bunkyo", nameKo: "분쿄구" },
  { code: "toshima", kind: "ward", nameJa: "豊島区", nameEn: "Toshima", nameKo: "도시마구" },
  { code: "ota", kind: "ward", nameJa: "大田区", nameEn: "Ota", nameKo: "오타구" },
  { code: "koto", kind: "ward", nameJa: "江東区", nameEn: "Koto", nameKo: "고토구" },
  { code: "edogawa", kind: "ward", nameJa: "江戸川区", nameEn: "Edogawa", nameKo: "에도가와구" },
  { code: "nerima", kind: "ward", nameJa: "練馬区", nameEn: "Nerima", nameKo: "네리마구" },
  { code: "itabashi", kind: "ward", nameJa: "板橋区", nameEn: "Itabashi", nameKo: "이타바시구" },
  { code: "suginami", kind: "ward", nameJa: "杉並区", nameEn: "Suginami", nameKo: "스기나미구" },
  { code: "katsushika", kind: "ward", nameJa: "葛飾区", nameEn: "Katsushika", nameKo: "가쓰시카구" },
  { code: "arakawa", kind: "ward", nameJa: "荒川区", nameEn: "Arakawa", nameKo: "아라카와구" },
  { code: "kita", kind: "ward", nameJa: "北区", nameEn: "Kita", nameKo: "기타구" },
  { code: "shinagawa", kind: "ward", nameJa: "品川区", nameEn: "Shinagawa", nameKo: "시나가와구" },
  { code: "musashino", kind: "city", nameJa: "武蔵野市", nameEn: "Musashino", nameKo: "무사시노시" },
  { code: "mitaka", kind: "city", nameJa: "三鷹市", nameEn: "Mitaka", nameKo: "미타카시" },
  { code: "fuchu", kind: "city", nameJa: "府中市", nameEn: "Fuchu", nameKo: "후추시" },
  { code: "tachikawa", kind: "city", nameJa: "立川市", nameEn: "Tachikawa", nameKo: "다치카와시" },
  { code: "hachioji", kind: "city", nameJa: "八王子市", nameEn: "Hachioji", nameKo: "하치오지시" },
  { code: "machida", kind: "city", nameJa: "町田市", nameEn: "Machida", nameKo: "마치다시" },
  { code: "chofu", kind: "city", nameJa: "調布市", nameEn: "Chofu", nameKo: "조후시" },
];

/** Dedupe display list (shibuya appears once). */
export const TOKYO_AREA_PICKER = TOKYO_AREAS.filter(
  (area, index, arr) =>
    area.code !== "shibuya-ku" &&
    arr.findIndex((a) => a.nameEn === area.nameEn) === index,
);

export function filterTokyoAreas(
  scope: "all" | "wards" | "cities",
): TokyoArea[] {
  if (scope === "wards") return TOKYO_AREA_PICKER.filter((a) => a.kind === "ward");
  if (scope === "cities") return TOKYO_AREA_PICKER.filter((a) => a.kind === "city");
  return TOKYO_AREA_PICKER;
}
