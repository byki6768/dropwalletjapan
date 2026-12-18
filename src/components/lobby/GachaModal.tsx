"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import {
  GACHA_TARGETS,
  getWalletCard,
  type WalletCardId,
} from "@/lib/lobby/walletCards";
import { gachaDelayMs, ticketSpring } from "@/lib/motion/presets";
import { useAppStore } from "@/store/useAppStore";

export function GachaModal() {
  const { t, lang } = useI18n();
  const open = useAppStore((s) => s.gachaOpen);
  const setGachaOpen = useAppStore((s) => s.setGachaOpen);
  const beginHuntFlow = useAppStore((s) => s.beginHuntFlow);
  const unlockBadge = useAppStore((s) => s.unlockBadge);

  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<WalletCardId | null>(null);

  const highlight = useMemo(() => {
    const index = Math.floor(progress * GACHA_TARGETS.length) % GACHA_TARGETS.length;
    return GACHA_TARGETS[index] ?? "tokyo_popups";
  }, [progress]);

  useEffect(() => {
    if (!open) {
      setProgress(0);
      setResult(null);
      return;
    }

    let cancelled = false;
    let timer: number | undefined;
    const started = performance.now();
    const duration = 2400;

    const step = () => {
      if (cancelled) return;
      const raw = Math.min(1, (performance.now() - started) / duration);
      setProgress(raw);
      if (raw < 1) {
        timer = window.setTimeout(step, gachaDelayMs(raw));
      } else {
        const pick =
          GACHA_TARGETS[Math.floor(Math.random() * GACHA_TARGETS.length)] ??
          "tokyo_popups";
        setResult(pick);
        unlockBadge("drop_hunter");
      }
    };

    timer = window.setTimeout(step, 40);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [open, unlockBadge]);

  const active = result ?? highlight;
  const card = getWalletCard(active);
  const subtitle =
    lang === "en"
      ? card.subtitleEn
      : lang === "ko"
        ? card.subtitleKo
        : card.subtitleJa;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-testid="gacha-modal"
        >
          <motion.div
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-canvas p-6 shadow-[0_16px_40px_rgba(15,23,42,0.18)]"
            initial={{ scale: 0.9, y: 18, opacity: 0.85 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={ticketSpring}
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-coral-glow blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-mint-glow blur-2xl" />

            <h2 className="relative text-xl font-bold text-primary-ink">
              {t("lobby.gachaTitle")}
            </h2>
            <p className="relative mt-1 text-sm text-muted-ink">
              {result ? t("lobby.gachaResult") : t("lobby.gachaSpinning")}
            </p>

            <motion.div
              key={active}
              className="relative mt-6 overflow-hidden rounded-2xl border border-white/40 p-5 text-white shadow-lg"
              style={{
                backgroundImage: `linear-gradient(135deg, ${card.gradientFrom}, ${card.gradientTo})`,
              }}
              animate={
                result
                  ? { scale: [0.9, 1.1, 1], rotate: [0, -2, 1, 0] }
                  : { scale: 1 }
              }
              transition={ticketSpring}
            >
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_40%,rgba(255,255,255,0.35)_50%,transparent_60%)]" />
              <p className="relative text-xs uppercase tracking-[0.18em] text-white/75">
                {card.seal}
              </p>
              <p className="relative mt-2 text-2xl font-bold">{t(card.titleKey)}</p>
              <p className="relative mt-1 text-sm text-white/85">{subtitle}</p>
            </motion.div>

            <div className="relative mt-6 flex flex-col gap-2">
              {result ? (
                <button
                  type="button"
                  className="min-h-11 rounded-full bg-pop-coral px-4 text-sm font-semibold text-white"
                  data-testid="gacha-continue"
                  onClick={() => {
                    setGachaOpen(false);
                    beginHuntFlow(result);
                  }}
                >
                  {t("lobby.gachaContinue")}
                </button>
              ) : null}
              <button
                type="button"
                className="min-h-11 rounded-full border border-black/10 bg-white px-4 text-sm font-semibold text-primary-ink"
                data-testid="gacha-close"
                onClick={() => setGachaOpen(false)}
              >
                {t("common.cancel")}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
