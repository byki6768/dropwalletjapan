"use client";

import { create } from "zustand";
import type { MockDrop } from "@/lib/drops/mockDrops";
import {
  DEFAULT_CARD_ORDER,
  sanitizeCardOrder,
  type WalletCardId,
} from "@/lib/lobby/walletCards";
import type { PrefectureCode } from "@/lib/areas/prefectures";
import {
  clearPersistedSession,
  isAuthenticated,
  loadPersistedSession,
  savePersistedSession,
  type AuthKind,
} from "@/lib/session/persist";

export type Lang = "ja" | "en" | "ko";
export type LayoutMode = "auto" | "portrait" | "landscape" | "desktop";

export type ScreenId =
  | "intro"
  | "lobby"
  | "login"
  | "signup"
  | "guestGate"
  | "hunterFlip"
  | "hypeDial"
  | "aiLoading"
  | "swipeDeck"
  | "dropDossier"
  | "routePlanner"
  | "myInfoGate"
  | "myInfo"
  | "myPage"
  | "collectorPassport"
  | "dropBag"
  | "badges"
  | "systemStatus"
  | "animationLab";

export interface UserSession {
  id: string | null;
  nickname: string | null;
  authKind: AuthKind;
  loginIdMasked: string | null;
  loginIdFull: string | null;
}

export interface HunterTraits {
  channel: "offline" | "online";
  pace: "open_run" | "reservation";
  taste: "value" | "hype";
  geography: "wards23" | "suburbs";
}

export type TimeframeChip =
  | "ai"
  | "now"
  | "weekend"
  | "trip"
  | "upcoming"
  | "ending";

export type AreaScope = "all" | "wards" | "cities";

export interface PassportEntry {
  dropId: string;
  tornAt: string;
  stampLabel: string;
  xpAwarded: number;
  titleJa: string;
  titleEn: string;
  titleKo: string;
  releaseAt?: string;
}

export interface VaultState {
  personalNotes: string;
  shoeSize: string;
  apparelSize: string;
  raffleNotes: string;
}

export interface ExplorationItem {
  id: string;
  label: string;
  kind: "drop" | "brand" | "venue";
  at: string;
}

export interface AlarmPrefs {
  d1: boolean;
  h1: boolean;
  m10: boolean;
}

export interface RouteCandidate {
  id: number;
  title: string;
  stops: Array<{ name: string; lat: number; lng: number; stayMin: number }>;
  travelMin: number;
  mapsUrl: string;
}

export interface ToastState {
  id: number;
  message: string;
}

export interface RewardBoxState {
  open: boolean;
  badge: string | null;
}

export interface AppState {
  lang: Lang;
  layoutMode: LayoutMode;
  screen: ScreenId;
  soundEnabled: boolean;
  user: UserSession;
  xp: number;
  level: number;
  badges: string[];
  savedDrops: string[];
  bagDrops: MockDrop[];
  routeCandidates: number;
  reorderCount: number;
  menuTapCount: number;
  cardOrder: WalletCardId[];
  selectedCategory: WalletCardId | null;
  selectedDropId: string | null;
  hunterTraits: HunterTraits;
  hypeEnergy: number;
  timeframe: TimeframeChip;
  areaScope: AreaScope;
  prefectureCode: PrefectureCode;
  tokyoAreaCode: string | null;
  tripStart: string | null;
  tripEnd: string | null;
  deckDrops: MockDrop[];
  passportEntries: PassportEntry[];
  vault: VaultState;
  explorationHistory: ExplorationItem[];
  alarmPrefs: AlarmPrefs;
  soldOutReports: Record<string, number>;
  routePlans: RouteCandidate[];
  logoutOpen: boolean;
  memberLockOpen: boolean;
  gachaOpen: boolean;
  rewardBox: RewardBoxState;
  toast: ToastState | null;
  cycleLang: () => void;
  setLang: (lang: Lang) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  setScreen: (screen: ScreenId) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setUser: (user: Partial<UserSession>) => void;
  clearSession: () => void;
  requireAuthThen: (next: ScreenId) => void;
  setCardOrder: (order: WalletCardId[]) => void;
  resetCardOrder: () => void;
  bumpReorder: () => void;
  bumpMenuTap: () => void;
  selectCategory: (id: WalletCardId) => void;
  beginHuntFlow: (category: WalletCardId) => void;
  setHunterTraits: (traits: Partial<HunterTraits>) => void;
  setHypeEnergy: (value: number) => void;
  setTimeframe: (chip: TimeframeChip) => void;
  setAreaScope: (scope: AreaScope) => void;
  setPrefectureCode: (code: PrefectureCode) => void;
  setTokyoAreaCode: (code: string | null) => void;
  setTripRange: (start: string | null, end: string | null) => void;
  setDeckDrops: (drops: MockDrop[]) => void;
  setSelectedDropId: (id: string | null) => void;
  addSavedDrop: (drop: MockDrop) => void;
  removeSavedDrop: (id: string) => void;
  setRouteCandidates: (count: number) => void;
  addPassportEntry: (entry: PassportEntry) => void;
  removePassportEntry: (dropId: string) => void;
  setVault: (vault: Partial<VaultState>) => void;
  pushExploration: (item: Omit<ExplorationItem, "id" | "at"> & { id?: string }) => void;
  setAlarmPrefs: (prefs: Partial<AlarmPrefs>) => void;
  reportSoldOut: (dropId: string) => number;
  setRoutePlans: (plans: RouteCandidate[]) => void;
  awardXp: (amount: number) => void;
  unlockBadge: (badge: string) => void;
  setLogoutOpen: (open: boolean) => void;
  setMemberLockOpen: (open: boolean) => void;
  setGachaOpen: (open: boolean) => void;
  openRewardBox: (badge: string) => void;
  closeRewardBox: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;
  hydrateSession: () => void;
  persistSession: () => void;
}

const LANG_CYCLE: Lang[] = ["ja", "en", "ko"];

function levelFromXp(xp: number) {
  return Math.max(1, Math.floor(xp / 500) + 1);
}

const defaultUser: UserSession = {
  id: null,
  nickname: null,
  authKind: "none",
  loginIdMasked: null,
  loginIdFull: null,
};

const defaultTraits: HunterTraits = {
  channel: "offline",
  pace: "open_run",
  taste: "value",
  geography: "wards23",
};

export const useAppStore = create<AppState>((set, get) => ({
  lang: "ja",
  layoutMode: "auto",
  screen: "intro",
  soundEnabled: false,
  user: { ...defaultUser },
  xp: 0,
  level: 1,
  badges: [],
  savedDrops: [],
  bagDrops: [],
  routeCandidates: 0,
  reorderCount: 0,
  menuTapCount: 0,
  cardOrder: [...DEFAULT_CARD_ORDER],
  selectedCategory: null,
  selectedDropId: null,
  hunterTraits: { ...defaultTraits },
  hypeEnergy: 40,
  timeframe: "ai",
  areaScope: "all",
  prefectureCode: "TOKYO",
  tokyoAreaCode: null,
  tripStart: null,
  tripEnd: null,
  deckDrops: [],
  passportEntries: [],
  vault: {
    personalNotes: "",
    shoeSize: "",
    apparelSize: "",
    raffleNotes: "",
  },
  explorationHistory: [],
  alarmPrefs: { d1: true, h1: true, m10: false },
  soldOutReports: {},
  routePlans: [],
  logoutOpen: false,
  memberLockOpen: false,
  gachaOpen: false,
  rewardBox: { open: false, badge: null },
  toast: null,

  cycleLang: () =>
    set((s) => {
      const idx = LANG_CYCLE.indexOf(s.lang);
      return { lang: LANG_CYCLE[(idx + 1) % LANG_CYCLE.length] };
    }),

  setLang: (lang) => set({ lang }),
  setLayoutMode: (mode) => set({ layoutMode: mode }),
  setScreen: (screen) => set({ screen }),
  setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),

  setUser: (user) =>
    set((s) => {
      const next = { ...s.user, ...user };
      return { user: next };
    }),

  clearSession: () => {
    clearPersistedSession();
    set({
      user: { ...defaultUser },
      logoutOpen: false,
      screen: "lobby",
    });
  },

  requireAuthThen: (next) => {
    const { user } = get();
    if (isAuthenticated(user.authKind)) {
      set({ screen: next });
    } else {
      set({ screen: "guestGate", selectedCategory: get().selectedCategory });
    }
  },

  setCardOrder: (order) => set({ cardOrder: sanitizeCardOrder(order) }),

  resetCardOrder: () => set({ cardOrder: [...DEFAULT_CARD_ORDER] }),

  bumpReorder: () =>
    set((s) => {
      const reorderCount = s.reorderCount + 1;
      if (reorderCount >= 3 && !s.badges.includes("deck_curator")) {
        return {
          reorderCount,
          badges: [...s.badges, "deck_curator"],
          rewardBox: { open: true, badge: "deck_curator" },
        };
      }
      return { reorderCount };
    }),

  bumpMenuTap: () =>
    set((s) => {
      const menuTapCount = s.menuTapCount + 1;
      if (menuTapCount >= 5 && !s.badges.includes("secret_scout")) {
        return {
          menuTapCount: 0,
          badges: [...s.badges, "secret_scout"],
          rewardBox: { open: true, badge: "secret_scout" },
        };
      }
      return { menuTapCount };
    }),

  selectCategory: (id) => set({ selectedCategory: id }),

  beginHuntFlow: (category) => {
    set({
      selectedCategory: category,
      hunterTraits: { ...defaultTraits },
      hypeEnergy: 40,
      timeframe: "ai",
      selectedDropId: null,
    });
    get().requireAuthThen("hunterFlip");
  },

  setHunterTraits: (traits) =>
    set((s) => ({ hunterTraits: { ...s.hunterTraits, ...traits } })),

  setHypeEnergy: (value) =>
    set({ hypeEnergy: Math.min(100, Math.max(10, Math.round(value))) }),

  setTimeframe: (chip) => set({ timeframe: chip }),
  setAreaScope: (scope) => set({ areaScope: scope }),
  setPrefectureCode: (code) =>
    set({
      prefectureCode: code,
      tokyoAreaCode: null,
      areaScope: code === "TOKYO" ? get().areaScope : "all",
    }),
  setTokyoAreaCode: (code) => set({ tokyoAreaCode: code }),
  setTripRange: (start, end) => set({ tripStart: start, tripEnd: end }),
  setDeckDrops: (drops) => set({ deckDrops: drops }),
  setSelectedDropId: (id) => set({ selectedDropId: id }),

  addSavedDrop: (drop) =>
    set((s) =>
      s.savedDrops.includes(drop.id)
        ? s
        : {
            savedDrops: [...s.savedDrops, drop.id],
            bagDrops: [drop, ...s.bagDrops],
          },
    ),

  removeSavedDrop: (id) =>
    set((s) => ({
      savedDrops: s.savedDrops.filter((d) => d !== id),
      bagDrops: s.bagDrops.filter((d) => d.id !== id),
    })),

  setRouteCandidates: (count) =>
    set({ routeCandidates: Math.min(5, Math.max(0, count)) }),

  addPassportEntry: (entry) =>
    set((s) => {
      if (s.passportEntries.some((p) => p.dropId === entry.dropId)) return s;
      return { passportEntries: [entry, ...s.passportEntries] };
    }),

  removePassportEntry: (dropId) =>
    set((s) => ({
      passportEntries: s.passportEntries.filter((p) => p.dropId !== dropId),
    })),

  setVault: (vault) =>
    set((s) => ({ vault: { ...s.vault, ...vault } })),

  pushExploration: (item) =>
    set((s) => ({
      explorationHistory: [
        {
          id: item.id ?? crypto.randomUUID(),
          label: item.label,
          kind: item.kind,
          at: new Date().toISOString(),
        },
        ...s.explorationHistory,
      ].slice(0, 40),
    })),

  setAlarmPrefs: (prefs) =>
    set((s) => ({ alarmPrefs: { ...s.alarmPrefs, ...prefs } })),

  reportSoldOut: (dropId) => {
    const s = get();
    const nextCount = (s.soldOutReports[dropId] ?? 0) + 1;
    const soldOutReports = { ...s.soldOutReports, [dropId]: nextCount };
    const deckDrops =
      nextCount >= 3
        ? s.deckDrops.map((d) =>
            d.id === dropId ? { ...d, stockStatus: "sold_out" as const } : d,
          )
        : s.deckDrops;
    set({
      soldOutReports,
      deckDrops,
      xp: s.xp + 20,
      level: levelFromXp(s.xp + 20),
    });
    return nextCount;
  },

  setRoutePlans: (plans) => set({ routePlans: plans, routeCandidates: plans.length }),

  awardXp: (amount) =>
    set((s) => {
      const xp = s.xp + amount;
      return { xp, level: levelFromXp(xp) };
    }),

  unlockBadge: (badge) =>
    set((s) =>
      s.badges.includes(badge)
        ? s
        : {
            badges: [...s.badges, badge],
            rewardBox: { open: true, badge },
          },
    ),

  setLogoutOpen: (open) => set({ logoutOpen: open }),
  setMemberLockOpen: (open) => set({ memberLockOpen: open }),
  setGachaOpen: (open) => set({ gachaOpen: open }),

  openRewardBox: (badge) => set({ rewardBox: { open: true, badge } }),
  closeRewardBox: () => set({ rewardBox: { open: false, badge: null } }),

  showToast: (message) =>
    set({ toast: { id: Date.now(), message } }),
  clearToast: () => set({ toast: null }),

  hydrateSession: () => {
    const persisted = loadPersistedSession();
    if (!persisted) return;
    set({
      user: {
        id: persisted.id,
        nickname: persisted.nickname,
        authKind: persisted.authKind,
        loginIdMasked: persisted.loginIdMasked,
        loginIdFull: persisted.loginIdFull,
      },
      xp: persisted.xp,
      level: persisted.level || levelFromXp(persisted.xp),
      badges: persisted.badges ?? [],
    });
  },

  persistSession: () => {
    const s = get();
    savePersistedSession({
      id: s.user.id,
      nickname: s.user.nickname,
      authKind: s.user.authKind,
      loginIdMasked: s.user.loginIdMasked,
      loginIdFull: s.user.loginIdFull,
      xp: s.xp,
      level: s.level,
      badges: s.badges,
    });
  },
}));
