/** Map UI short codes → hub `tokyo_areas.code` (e.g. shibuya → Shibuya-ku). */
const SHORT_TO_HUB: Record<string, string> = {
  shibuya: "Shibuya-ku",
  "shibuya-ku": "Shibuya-ku",
  shinjuku: "Shinjuku-ku",
  "shinjuku-ku": "Shinjuku-ku",
  minato: "Minato-ku",
  "minato-ku": "Minato-ku",
  chuo: "Chuo-ku",
  "chuo-ku": "Chuo-ku",
  chiyoda: "Chiyoda-ku",
  "chiyoda-ku": "Chiyoda-ku",
  musashino: "Musashino-shi",
  "musashino-shi": "Musashino-shi",
  mitaka: "Mitaka-shi",
  "mitaka-shi": "Mitaka-shi",
  setagaya: "Setagaya-ku",
  meguro: "Meguro-ku",
  nakano: "Nakano-ku",
  taito: "Taito-ku",
  sumida: "Sumida-ku",
  bunkyo: "Bunkyo-ku",
  toshima: "Toshima-ku",
  ota: "Ota-ku",
  koto: "Koto-ku",
  edogawa: "Edogawa-ku",
  nerima: "Nerima-ku",
  itabashi: "Itabashi-ku",
  suginami: "Suginami-ku",
  katsushika: "Katsushika-ku",
  arakawa: "Arakawa-ku",
  kita: "Kita-ku",
  shinagawa: "Shinagawa-ku",
  fuchu: "Fuchu-shi",
  tachikawa: "Tachikawa-shi",
  hachioji: "Hachioji-shi",
};

export function toHubAreaCode(code: string | null | undefined): string | null {
  if (!code) return null;
  const trimmed = code.trim();
  if (!trimmed) return null;
  return SHORT_TO_HUB[trimmed.toLowerCase()] ?? trimmed;
}
