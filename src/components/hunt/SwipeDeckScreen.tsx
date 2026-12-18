"use client";

import {
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import {
  formatJpyRange,
  type EntryMethod,
  type MockDrop,
  type StockStatus,
} from "@/lib/drops/mockDrops";
import { arcadeSpring } from "@/lib/motion/presets";
import { useAppStore } from "@/store/useAppStore";

const ENTRY_KEY: Record<EntryMethod, string> = {
  raffle: "entry.raffle",
  fcfs: "entry.fcfs",
  numbered_ticket: "entry.numberedTicket",
  booking: "entry.booking",
  walk_in: "entry.walkIn",
};

const STOCK_KEY: Record<StockStatus, string> = {
  live: "stock.live",
  upcoming: "stock.upcoming",
  low_stock: "stock.lowStock",
  sold_out: "stock.soldOut",
};

function entryBadgeClass(method: EntryMethod) {
  if (method === "raffle" || method === "numbered_ticket") {
    return "bg-amber-50 text-amber-800";
  }
  if (method === "fcfs") return "bg-sky-50 text-sky-800";
  if (method === "booking") return "bg-violet-50 text-violet-800";
  return "bg-emerald-50 text-emerald-800";
}

function stockBadgeClass(status: StockStatus) {
  if (status === "live") return "bg-emerald-50 text-emerald-700";
  if (status === "low_stock") return "bg-orange-50 text-orange-700";
  if (status === "upcoming") return "bg-blue-50 text-blue-700";
  return "bg-slate-100 text-slate-600";
}

function SwipeCard({
  drop,
  onSkip,
  onCop,
  onInspect,
}: {
  drop: MockDrop;
  onSkip: () => void;
  onCop: () => void;
  onInspect: () => void;
}) {
  const { t, lang } = useI18n();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const copOpacity = useTransform(x, [40, 140], [0, 1]);
  const skipOpacity = useTransform(x, [-140, -40], [1, 0]);

  const title =
    lang === "ja" ? drop.titleJa : lang === "ko" ? drop.titleKo : drop.titleEn;
  const brand =
    lang === "ja" ? drop.brandJa : lang === "ko" ? drop.brandKo : drop.brandEn;
  const area =
    lang === "ja" ? drop.areaJa : lang === "ko" ? drop.areaKo : drop.areaEn;
  const summary =
    lang === "ja"
      ? drop.summaryJa
      : lang === "ko"
        ? drop.summaryKo
        : drop.summaryEn;

  const settle = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 120) onCop();
    else if (info.offset.x < -120) onSkip();
  };

  return (
    <motion.article
      className="relative w-full max-w-md touch-pan-y rounded-3xl border border-black/5 bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.12)]"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={settle}
      transition={arcadeSpring}
      layoutId={`drop-card-${drop.id}`}
      data-testid={`swipe-card-${drop.id}`}
    >
      <motion.div
        className="pointer-events-none absolute left-5 top-5 rounded-lg border-2 border-slate-400 px-3 py-1 text-sm font-bold text-slate-500"
        style={{ opacity: skipOpacity }}
      >
        SKIP
      </motion.div>
      <motion.div
        className="pointer-events-none absolute right-5 top-5 rounded-lg border-2 border-cyber-mint px-3 py-1 text-sm font-bold text-emerald-600"
        style={{ opacity: copOpacity }}
      >
        {t("swipe.cop")}
      </motion.div>

      <div className="flex flex-wrap gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${entryBadgeClass(drop.entryMethod)}`}
        >
          {t(ENTRY_KEY[drop.entryMethod])}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${stockBadgeClass(drop.stockStatus)}`}
        >
          {drop.stockStatus === "live" ? (
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          ) : null}
          {t(STOCK_KEY[drop.stockStatus])}
        </span>
      </div>

      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-ink">
        {brand}
      </p>
      <h3 className="mt-1 text-xl font-bold text-primary-ink">{title}</h3>
      <p className="mt-2 text-sm text-primary-ink">{summary}</p>

      <div className="mt-4 rounded-2xl bg-canvas p-3">
        <p className="text-lg font-bold tabular-nums text-primary-ink">
          {formatJpyRange(drop.priceMinJpy, drop.priceMaxJpy)}
        </p>
        <p className="mt-1 text-sm text-muted-ink">
          {area} · {drop.distanceKm.toFixed(1)}km
        </p>
        <p className="mt-1 text-xs text-muted-ink">
          JST {new Date(drop.releaseAt).toLocaleString()}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <button
          type="button"
          className="min-h-11 rounded-full bg-canvas text-sm font-semibold"
          data-testid="swipe-skip"
          onClick={onSkip}
        >
          {t("swipe.skip")}
        </button>
        <button
          type="button"
          className="min-h-11 rounded-full bg-primary-ink text-sm font-semibold text-white"
          data-testid="swipe-inspect"
          onClick={onInspect}
        >
          {t("swipe.inspect")}
        </button>
        <button
          type="button"
          className="min-h-11 rounded-full bg-pop-coral text-sm font-semibold text-white"
          data-testid="swipe-cop"
          onClick={onCop}
        >
          {t("swipe.cop")}
        </button>
      </div>
    </motion.article>
  );
}

export function SwipeDeckScreen() {
  const { t } = useI18n();
  const deckDrops = useAppStore((s) => s.deckDrops);
  const addSavedDrop = useAppStore((s) => s.addSavedDrop);
  const setSelectedDropId = useAppStore((s) => s.setSelectedDropId);
  const setScreen = useAppStore((s) => s.setScreen);
  const showToast = useAppStore((s) => s.showToast);
  const [index, setIndex] = useState(0);

  const current = deckDrops[index];

  const advance = () => {
    if (index >= deckDrops.length - 1) {
      showToast(t("swipe.deckComplete"));
      setScreen("lobby");
      return;
    }
    setIndex((value) => value + 1);
  };

  if (!current) {
    return (
      <section className="rounded-3xl bg-white p-6" data-testid="screen-swipeDeck">
        <p className="text-muted-ink">{t("swipe.empty")}</p>
        <button
          type="button"
          className="mt-4 min-h-11 rounded-full bg-primary-ink px-4 text-sm font-semibold text-white"
          onClick={() => setScreen("lobby")}
        >
          {t("nav.lobby")}
        </button>
      </section>
    );
  }

  return (
    <section
      className="flex flex-col items-center gap-4"
      data-testid="screen-swipeDeck"
    >
      <div className="w-full max-w-md">
        <h2 className="text-2xl font-bold text-primary-ink">{t("swipe.title")}</h2>
        <p className="mt-1 text-sm text-muted-ink">
          {t("swipe.subtitle")} ({index + 1}/{deckDrops.length})
        </p>
      </div>

      <SwipeCard
        key={current.id}
        drop={current}
        onSkip={advance}
        onCop={() => {
          addSavedDrop(current.id);
          showToast(t("swipe.copped"));
          advance();
        }}
        onInspect={() => {
          setSelectedDropId(current.id);
          setScreen("dropDossier");
        }}
      />
    </section>
  );
}
