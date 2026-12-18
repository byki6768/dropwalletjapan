"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import {
  LIVE_TICKER_ITEMS,
  formatCountdown,
} from "@/lib/lobby/liveTicker";

export function LiveTicker() {
  const { lang } = useI18n();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const labelFor = (item: (typeof LIVE_TICKER_ITEMS)[number]) => {
    if (lang === "en") return item.labelEn;
    if (lang === "ko") return item.labelKo;
    return item.labelJa;
  };

  const parts = LIVE_TICKER_ITEMS.map((item) => {
    if (item.id === "harajuku-collab" && item.minutesOffset > 0) {
      const seconds = item.minutesOffset * 60 - tick;
      const suffix =
        lang === "en"
          ? "Limited Collab"
          : lang === "ko"
            ? "한정 콜라보"
            : "限定コラボ";
      return `D-0 ${formatCountdown(seconds)} · ${suffix}`;
    }
    return labelFor(item);
  });

  const line = parts.join("   ·   ");

  return (
    <div
      className="relative overflow-hidden rounded-full border border-black/5 bg-white px-1 py-2 shadow-[0_8px_20px_rgba(15,23,42,0.05)]"
      data-testid="live-ticker"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white to-transparent" />
      <div className="flex whitespace-nowrap">
        <div className="animate-dropwallet-ticker px-4 text-xs font-semibold text-primary-ink">
          {line}
          <span className="mx-6 text-muted-ink">·</span>
          {line}
        </div>
      </div>
    </div>
  );
}
