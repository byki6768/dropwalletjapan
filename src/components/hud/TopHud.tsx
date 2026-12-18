"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import { arcadeSpring } from "@/lib/motion/presets";
import { useAppStore } from "@/store/useAppStore";

/** Show the *next* language to switch into (ja→En, en→Ko, ko→Ja). */
const LANG_NEXT_LABEL = { ja: "En", en: "Ko", ko: "Ja" } as const;

export function TopHud() {
  const { t, lang, cycleLang } = useI18n();
  const screen = useAppStore((s) => s.screen);
  const xp = useAppStore((s) => s.xp);
  const level = useAppStore((s) => s.level);
  const nickname = useAppStore((s) => s.user.nickname);
  const savedDrops = useAppStore((s) => s.savedDrops);
  const setScreen = useAppStore((s) => s.setScreen);
  const setLogoutOpen = useAppStore((s) => s.setLogoutOpen);
  const [displayXp, setDisplayXp] = useState(xp);

  const hidden = ["intro", "login", "signup"].includes(screen);

  useEffect(() => {
    let frame = 0;
    const start = displayXp;
    const delta = xp - start;
    if (delta === 0) return;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / 500);
      setDisplayXp(Math.round(start + delta * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xp]);

  if (hidden) return null;

  const xpProgress = Math.min(100, ((displayXp % 500) / 500) * 100);

  return (
    <header
      className="sticky top-0 z-30 flex min-w-0 items-center gap-1.5 border-b border-black/5 bg-[color-mix(in_srgb,var(--canvas)_88%,white)] px-2 py-2 backdrop-blur-md sm:gap-2 sm:px-3"
      data-testid="top-hud"
    >
      <button
        type="button"
        onClick={cycleLang}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-black/5 bg-white px-3 text-sm font-semibold text-primary-ink shadow-[0_10px_28px_rgba(15,23,42,0.06)]"
        aria-label={t("nav.language")}
        data-testid="lang-cycle"
      >
        {LANG_NEXT_LABEL[lang]}
      </button>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-medium text-muted-ink">
          <span className="min-w-0 truncate">
            {nickname ? (
              <span className="text-primary-ink" data-testid="hud-nickname">
                {nickname}
              </span>
            ) : null}
            {nickname ? " · " : null}
            {t("common.level")} {level}
          </span>
          <span className="shrink-0 tabular-nums">{displayXp} XP</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-black/5">
          <motion.div
            className="h-full rounded-full bg-pop-coral"
            animate={{ width: `${xpProgress}%` }}
            transition={arcadeSpring}
          />
        </div>
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          className="inline-flex min-h-11 max-w-[7.5rem] items-center gap-1 truncate rounded-full border border-black/5 bg-white px-2.5 text-xs font-semibold text-primary-ink shadow-[0_10px_28px_rgba(15,23,42,0.06)] sm:max-w-none sm:px-3"
          data-testid="drop-bag"
          aria-label={t("nav.dropBag")}
          onClick={() => setScreen("dropBag")}
        >
          <span className="truncate">{t("nav.dropBag")}</span>
          <AnimatePresence mode="popLayout">
            <motion.span
              key={savedDrops.length}
              initial={{ scale: 0.7, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={arcadeSpring}
              className="inline-flex min-h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-pop-coral/15 text-pop-coral"
            >
              {savedDrops.length}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      <button
        type="button"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-black/5 bg-white text-primary-ink shadow-[0_10px_28px_rgba(15,23,42,0.06)]"
        aria-label={t("nav.logout")}
        data-testid="logout-button"
        onClick={() => setLogoutOpen(true)}
      >
        <LogOut size={16} />
      </button>
    </header>
  );
}
