import { UNSPLASH_HOURLY_HARD_CAP } from "@/lib/unsplash/policy";

export interface CachedPhoto {
  photoId: string;
  regularUrl: string;
  smallUrl: string;
  blurHash: string | null;
  avgColor: string | null;
  altText: string | null;
  photographerName: string;
  photographerUrl: string;
  unsplashUrl: string;
  downloadLocation: string | null;
  queryKey: string;
  orientation: string;
}

type MemoryEntry = { photo: CachedPhoto; expiresAt: number };

const memory = new Map<string, MemoryEntry>();
const MEMORY_TTL_MS = 15 * 60 * 1000;

let hourWindowStart = Date.now();
let hourlyRequests = 0;

function memoryKey(query: string, orientation: string) {
  return `${query.trim().toLowerCase()}::${orientation}`;
}

function rollHourWindow(now = Date.now()) {
  if (now - hourWindowStart >= 60 * 60 * 1000) {
    hourWindowStart = now;
    hourlyRequests = 0;
  }
}

export function getMemoryPhoto(query: string, orientation: string) {
  const key = memoryKey(query, orientation);
  const hit = memory.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    memory.delete(key);
    return null;
  }
  return hit.photo;
}

export function setMemoryPhoto(photo: CachedPhoto) {
  memory.set(memoryKey(photo.queryKey, photo.orientation), {
    photo,
    expiresAt: Date.now() + MEMORY_TTL_MS,
  });
}

export function canCallUnsplash() {
  rollHourWindow();
  return hourlyRequests < UNSPLASH_HOURLY_HARD_CAP;
}

export function recordUnsplashCall() {
  rollHourWindow();
  hourlyRequests += 1;
}

export function unsplashHourlyRemaining() {
  rollHourWindow();
  return Math.max(0, UNSPLASH_HOURLY_HARD_CAP - hourlyRequests);
}

export const FALLBACK_GRADIENTS: Record<
  string,
  { gradient: string; icon: string }
> = {
  popup: {
    gradient: "linear-gradient(135deg,#FFE4E6,#CCFBF1)",
    icon: "store",
  },
  sneaker: {
    gradient: "linear-gradient(135deg,#E0E7FF,#FCE7F3)",
    icon: "footprints",
  },
  default: {
    gradient: "linear-gradient(135deg,#FAF7F2,#FFE4E6)",
    icon: "sparkles",
  },
};
