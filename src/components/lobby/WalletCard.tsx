"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Nfc, SmartphoneNfc } from "lucide-react";
import { useRef, type PointerEvent } from "react";
import { useI18n } from "@/hooks/useI18n";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import type { WalletCardDef } from "@/lib/lobby/walletCards";
import { arcadeSpring, microFeedback } from "@/lib/motion/presets";

interface WalletCardProps {
  card: WalletCardDef;
  stacked?: boolean;
  index?: number;
  onOpen: () => void;
}

export function WalletCard({
  card,
  stacked = false,
  index = 0,
  onOpen,
}: WalletCardProps) {
  const { t, lang } = useI18n();
  const { reducedMotion } = useMotionPreference();
  const ref = useRef<HTMLButtonElement>(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 380, damping: 22 });
  const springY = useSpring(rotateY, { stiffness: 380, damping: 22 });
  const glareX = useTransform(springY, [-12, 12], [20, 80]);
  const glareY = useTransform(springX, [12, -12], [20, 80]);

  const subtitle =
    lang === "en"
      ? card.subtitleEn
      : lang === "ko"
        ? card.subtitleKo
        : card.subtitleJa;

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 18);
    rotateX.set((0.5 - py) * 14);
    el.style.setProperty("--sheen-x", `${px * 100}%`);
    el.style.setProperty("--sheen-y", `${py * 100}%`);
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      layout
      transition={arcadeSpring}
      whileTap={{ scale: 0.97 }}
      onClick={onOpen}
      onPointerMove={onPointerMove}
      onPointerLeave={resetTilt}
      data-testid={`wallet-card-${card.id}`}
      className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-white/35 p-4 text-left text-white shadow-[0_14px_32px_rgba(15,23,42,0.2)]"
      style={{
        backgroundImage: `linear-gradient(135deg, ${card.gradientFrom}, ${card.gradientTo})`,
        marginTop: stacked && index > 0 ? -52 : 0,
        minHeight: 118,
        transformStyle: "preserve-3d",
        rotateX: reducedMotion ? 0 : springX,
        rotateY: reducedMotion ? 0 : springY,
      }}
    >
      {/* Iridescent foil sheen */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-70 mix-blend-overlay"
        style={{
          background:
            "radial-gradient(420px circle at var(--sheen-x, 30%) var(--sheen-y, 20%), rgba(255,255,255,0.55), transparent 42%), linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.28) 50%, transparent 65%)",
          x: reducedMotion ? 0 : glareX,
          y: reducedMotion ? 0 : glareY,
        }}
      />

      <div className="relative z-10 flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/75">
              {String(card.order).padStart(2, "0")} · {card.seal}
            </p>
            {card.livePill ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D1FAE5]" />
                LIVE
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 text-lg font-bold leading-tight break-words">
            {t(card.titleKey)}
          </h3>
          <p className="mt-1 text-sm break-words text-white/85">{subtitle}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="rounded-md border border-[#F8E7B0]/70 bg-gradient-to-br from-[#F8E7B0]/90 to-[#D4AF37]/70 px-2 py-1 text-[10px] font-bold tracking-wide text-[#422006] shadow-inner">
            EMV
          </div>
          <Nfc size={18} className="text-white/80" aria-hidden />
          <SmartphoneNfc size={16} className="text-white/70" aria-hidden />
        </div>
      </div>

      <motion.div
        className="pointer-events-none absolute -right-6 -bottom-8 h-24 w-24 rounded-full bg-white/10 blur-xl"
        transition={microFeedback}
      />
    </motion.button>
  );
}
