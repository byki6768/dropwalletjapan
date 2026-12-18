import type { WalletCardId } from "@/lib/lobby/walletCards";
import type { HunterTraits } from "@/store/useAppStore";

export interface HunterFlipDef {
  key: keyof HunterTraits;
  front: { labelKey: string; value: HunterTraits[keyof HunterTraits] };
  back: { labelKey: string; value: HunterTraits[keyof HunterTraits] };
}

export interface HunterProfile {
  titleKey: string;
  subtitleKey: string;
  flips: HunterFlipDef[];
}

const BASE_FLIPS: HunterFlipDef[] = [
  {
    key: "channel",
    front: { labelKey: "hunter.offline", value: "offline" },
    back: { labelKey: "hunter.online", value: "online" },
  },
  {
    key: "pace",
    front: { labelKey: "hunter.openRun", value: "open_run" },
    back: { labelKey: "hunter.reservation", value: "reservation" },
  },
  {
    key: "taste",
    front: { labelKey: "hunter.valueCute", value: "value" },
    back: { labelKey: "hunter.hypeHighEnd", value: "hype" },
  },
  {
    key: "geography",
    front: { labelKey: "hunter.wards23", value: "wards23" },
    back: { labelKey: "hunter.suburbs", value: "suburbs" },
  },
];

/** Per-category copy overrides (same trait keys, different framing). */
const PROFILE_COPY: Partial<
  Record<WalletCardId, { titleKey: string; subtitleKey: string }>
> = {
  tokyo_popups: {
    titleKey: "hunter.profiles.popups.title",
    subtitleKey: "hunter.profiles.popups.subtitle",
  },
  character_collabs: {
    titleKey: "hunter.profiles.collabs.title",
    subtitleKey: "hunter.profiles.collabs.subtitle",
  },
  sneakers: {
    titleKey: "hunter.profiles.sneakers.title",
    subtitleKey: "hunter.profiles.sneakers.subtitle",
  },
  konbini: {
    titleKey: "hunter.profiles.konbini.title",
    subtitleKey: "hunter.profiles.konbini.subtitle",
  },
  beauty: {
    titleKey: "hunter.profiles.beauty.title",
    subtitleKey: "hunter.profiles.beauty.subtitle",
  },
  free_exhibitions: {
    titleKey: "hunter.profiles.free.title",
    subtitleKey: "hunter.profiles.free.subtitle",
  },
  lucky_drop: {
    titleKey: "hunter.profiles.lucky.title",
    subtitleKey: "hunter.profiles.lucky.subtitle",
  },
};

export function resolveHunterProfile(
  category: WalletCardId | null,
): HunterProfile {
  const copy = (category && PROFILE_COPY[category]) || {
    titleKey: "hunter.title",
    subtitleKey: "hunter.subtitle",
  };
  return {
    titleKey: copy.titleKey,
    subtitleKey: copy.subtitleKey,
    flips: BASE_FLIPS,
  };
}
