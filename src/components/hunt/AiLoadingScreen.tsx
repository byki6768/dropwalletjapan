"use client";

import { motion } from "framer-motion";
import { Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import { filterMockDrops } from "@/lib/drops/mockDrops";
import { useAppStore } from "@/store/useAppStore";

export function AiLoadingScreen() {
  const { t } = useI18n();
  const selectedCategory = useAppStore((s) => s.selectedCategory);
  const hypeEnergy = useAppStore((s) => s.hypeEnergy);
  const timeframe = useAppStore((s) => s.timeframe);
  const areaScope = useAppStore((s) => s.areaScope);
  const prefectureCode = useAppStore((s) => s.prefectureCode);
  const tokyoAreaCode = useAppStore((s) => s.tokyoAreaCode);
  const setDeckDrops = useAppStore((s) => s.setDeckDrops);
  const setScreen = useAppStore((s) => s.setScreen);
  const [timedOut, setTimedOut] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setTimedOut(false);

    const timeout = window.setTimeout(() => {
      if (!cancelled) setTimedOut(true);
    }, 8000);

    const run = async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      if (cancelled) return;

      const category =
        selectedCategory && selectedCategory !== "lucky_drop"
          ? selectedCategory
          : null;

      try {
        const res = await fetch("/api/quest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category,
            areaCode: tokyoAreaCode,
            prefectureCode,
            hype: hypeEnergy,
            lang: "ja",
          }),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          drops?: ReturnType<typeof filterMockDrops>;
        };
        if (!cancelled && json.ok && json.drops?.length) {
          setDeckDrops(json.drops);
          setScreen("swipeDeck");
          return;
        }
      } catch {
        /* mock fallback below */
      }

      if (cancelled) return;
      const drops = filterMockDrops({
        category: selectedCategory,
        hypeEnergy,
        timeframe,
        areaScope,
        tokyoAreaCode,
      });
      setDeckDrops(drops);
      setScreen("swipeDeck");
    };

    void run();

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [
    selectedCategory,
    hypeEnergy,
    timeframe,
    areaScope,
    prefectureCode,
    tokyoAreaCode,
    retryToken,
    setDeckDrops,
    setScreen,
  ]);

  return (
    <section
      className="space-y-4 rounded-3xl bg-[#FFF5F5] p-5"
      data-testid="screen-aiLoading"
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white text-pop-coral shadow-[0_10px_28px_rgba(15,23,42,0.06)]"
        >
          <Ticket size={20} />
        </motion.div>
        <div>
          <h2 className="text-xl font-bold text-primary-ink">
            {t("aiLoading.title")}
          </h2>
          <p className="text-sm text-muted-ink">{t("aiLoading.subtitle")}</p>
        </div>
      </div>

      <div className="space-y-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-2xl bg-white p-4 shadow-[0_10px_28px_rgba(15,23,42,0.04)]"
          >
            <div className="h-4 w-2/3 rounded bg-black/5" />
            <div className="mt-3 h-3 w-full rounded bg-black/5" />
            <div className="mt-2 h-3 w-5/6 rounded bg-black/5" />
            <motion.div
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFD6DB]/85 to-transparent"
              animate={{ x: ["-120%", "220%"] }}
              transition={{
                repeat: Infinity,
                duration: 1.25,
                ease: "easeInOut",
                delay: index * 0.15,
              }}
            />
          </div>
        ))}
      </div>

      {timedOut ? (
        <button
          type="button"
          className="min-h-11 w-full rounded-full bg-primary-ink text-sm font-semibold text-white"
          data-testid="ai-retry"
          onClick={() => {
            setTimedOut(false);
            setRetryToken((value) => value + 1);
          }}
        >
          {t("aiLoading.retry")}
        </button>
      ) : null}
    </section>
  );
}
