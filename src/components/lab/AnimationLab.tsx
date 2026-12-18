"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import {
  arcadeSpring,
  gachaDelayMs,
  ticketSpring,
} from "@/lib/motion/presets";

const LAB_ITEMS = [
  "M01",
  "M05",
  "M08",
  "M09",
  "M10",
  "M11",
  "M14",
  "M16",
  "M17",
  "M18",
  "M19",
  "M20",
] as const;

export function AnimationLab() {
  const { t } = useI18n();
  const [active, setActive] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  return (
    <section className="space-y-4" data-testid="screen-animationLab">
      <h2 className="text-2xl font-bold text-primary-ink">{t("nav.animationLab")}</h2>
      <p className="text-sm text-muted-ink">{t("lab.subtitle")}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        {LAB_ITEMS.map((id) => (
          <button
            key={id}
            type="button"
            className="min-h-11 rounded-2xl bg-white px-3 text-left text-sm font-semibold shadow-sm"
            data-testid={`lab-${id}`}
            onClick={() => {
              setActive(id);
              setTick((v) => v + 1);
            }}
          >
            {id} · {t(`lab.${id}`)}
          </button>
        ))}
      </div>

      <div
        className="relative flex min-h-40 items-center justify-center overflow-hidden rounded-3xl bg-canvas"
        data-testid="lab-stage"
      >
        <ReplayStage key={`${active}-${tick}`} id={active} />
      </div>
    </section>
  );
}

function ReplayStage({ id }: { id: string | null }) {
  if (!id) {
    return <p className="text-sm text-muted-ink">Select a motion</p>;
  }

  if (id === "M09") {
    return (
      <motion.div
        className="rounded-xl bg-white px-4 py-3"
        animate={{ x: [0, -8, 8, -6, 6, 0] }}
        transition={{ duration: 0.4 }}
      >
        Auth shake
      </motion.div>
    );
  }

  if (id === "M08") {
    return (
      <motion.div
        className="rounded-2xl bg-gradient-to-br from-[#FF5E6C] to-[#FF7A2F] px-6 py-8 text-white"
        animate={{ scale: [0.9, 1.1, 1], rotate: [0, -2, 1, 0] }}
        transition={{
          ...ticketSpring,
          delay: gachaDelayMs(0.8) / 1000,
        }}
      >
        Gacha bounce
      </motion.div>
    );
  }

  if (id === "M10") {
    return (
      <motion.div
        className="h-28 w-44 rounded-2xl bg-white shadow-md"
        initial={{ rotateY: 0 }}
        animate={{ rotateY: 180 }}
        transition={{ duration: 0.6 }}
        style={{ transformStyle: "preserve-3d" }}
      />
    );
  }

  if (id === "M14") {
    return (
      <motion.div
        className="w-56 rounded-2xl bg-white p-4 shadow-md"
        drag="x"
        dragConstraints={{ left: -80, right: 80 }}
        style={{ rotate: 0 }}
        whileDrag={{ rotate: 8 }}
      >
        Swipe card
      </motion.div>
    );
  }

  if (id === "M18" || id === "M19") {
    return (
      <motion.div
        className="rounded-lg border-4 border-red-500 px-3 py-2 text-lg font-black text-red-500"
        initial={{ scale: 2.4, rotate: -22, opacity: 0 }}
        animate={{ scale: 1, rotate: -6, opacity: 1 }}
        transition={ticketSpring}
      >
        COPPED!
      </motion.div>
    );
  }

  return (
    <motion.div
      className="h-16 w-16 rounded-full bg-pop-coral"
      animate={{ scale: [0.9, 1.08, 1], y: [0, -8, 0] }}
      transition={arcadeSpring}
    />
  );
}
