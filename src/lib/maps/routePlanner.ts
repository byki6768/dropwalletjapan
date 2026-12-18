import type { MockDrop } from "@/lib/drops/mockDrops";
import { googleMapsMultiWaypointUrl } from "@/lib/maps/googleMapsUrl";
import type { RouteCandidate } from "@/store/useAppStore";

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/** Mock AI multi-stop planner using real drop coordinates only. */
export function buildRouteCandidates(
  drops: MockDrop[],
  travelmode: "transit" | "walking" | "driving" | "ai" = "ai",
): RouteCandidate[] {
  const active = drops.filter((d) => d.stockStatus !== "sold_out").slice(0, 6);
  if (!active.length) return [];

  const mode =
    travelmode === "ai"
      ? (["transit", "walking", "driving"] as const)[
          Math.floor(Math.random() * 3)
        ]
      : travelmode;

  const plans: RouteCandidate[] = [];
  for (let i = 0; i < 5; i += 1) {
    const ordered = shuffle(active).slice(0, Math.min(3, active.length));
    const stops = ordered.map((d) => ({
      name: d.titleEn,
      lat: d.lat,
      lng: d.lng,
      stayMin: 25 + i * 5 + Math.floor(Math.random() * 15),
    }));
    const travelMin = 18 + i * 7 + stops.length * 12;
    plans.push({
      id: i + 1,
      title: `Candidate ${i + 1}`,
      stops,
      travelMin,
      mapsUrl: googleMapsMultiWaypointUrl({ stops, travelmode: mode }),
    });
  }
  return plans;
}
