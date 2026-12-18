"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Gift } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { ticketSpring } from "@/lib/motion/presets";
import { useAppStore } from "@/store/useAppStore";

const BADGE_LABEL: Record<string, string> = {
  deck_curator: "badges.deckCurator",
  secret_scout: "badges.secretScout",
  drop_hunter: "badges.dropHunter",
  tokyo_collector: "badges.tokyoCollector",
};

export function RewardBoxModal() {
  const { t } = useI18n();
  const rewardBox = useAppStore((s) => s.rewardBox);
  const closeRewardBox = useAppStore((s) => s.closeRewardBox);
  const badgeKey = rewardBox.badge
    ? BADGE_LABEL[rewardBox.badge] ?? "badges.title"
    : "badges.title";

  return (
    <AnimatePresence>
      {rewardBox.open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-testid="reward-box"
        >
          <motion.div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
            initial={{ scale: 0.7, rotate: -6 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={ticketSpring}
          >
            <motion.div
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-coral-glow text-pop-coral"
              animate={{ y: [0, -8, 0], rotate: [0, -4, 4, 0] }}
              transition={{ duration: 0.8 }}
            >
              <Gift size={28} />
            </motion.div>
            <h2 className="text-lg font-bold text-primary-ink">{t(badgeKey)}</h2>
            <p className="mt-2 text-sm text-muted-ink">{t("badges.title")}</p>
            <button
              type="button"
              className="mt-5 min-h-11 w-full rounded-full bg-pop-coral text-sm font-semibold text-white"
              onClick={closeRewardBox}
            >
              {t("common.continue")}
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
