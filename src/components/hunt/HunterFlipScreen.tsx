"use client";

import { useEffect } from "react";
import { useI18n } from "@/hooks/useI18n";
import {
  resolveHunterProfile,
  type HunterFlipDef,
} from "@/lib/hunter/profilesByCategory";
import { useAppStore, type HunterTraits } from "@/store/useAppStore";

function FlipCard({
  labelFront,
  labelBack,
  flipped,
  onFlip,
}: {
  labelFront: string;
  labelBack: string;
  flipped: boolean;
  onFlip: () => void;
}) {
  return (
    <button
      type="button"
      className="h-36 w-full [perspective:1000px]"
      onClick={onFlip}
      data-testid="flip-card"
    >
      <div
        className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-black/5 bg-white p-4 text-center text-base font-semibold text-primary-ink shadow-[0_10px_28px_rgba(15,23,42,0.08)] [backface-visibility:hidden]">
          {labelFront}
        </div>
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-pop-coral/20 bg-coral-glow p-4 text-center text-base font-semibold text-primary-ink shadow-[0_10px_28px_rgba(15,23,42,0.08)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          {labelBack}
        </div>
      </div>
    </button>
  );
}

export function HunterFlipScreen() {
  const { t } = useI18n();
  const traits = useAppStore((s) => s.hunterTraits);
  const setHunterTraits = useAppStore((s) => s.setHunterTraits);
  const selectedCategory = useAppStore((s) => s.selectedCategory);
  const setScreen = useAppStore((s) => s.setScreen);
  const showToast = useAppStore((s) => s.showToast);

  useEffect(() => {
    if (!selectedCategory) setScreen("lobby");
  }, [selectedCategory, setScreen]);

  const profile = resolveHunterProfile(selectedCategory);

  const onFlip = (def: HunterFlipDef) => {
    const flipped = traits[def.key] === def.back.value;
    setHunterTraits({
      [def.key]: flipped ? def.front.value : def.back.value,
    } as Partial<HunterTraits>);
  };

  return (
    <section className="space-y-4" data-testid="screen-hunterFlip">
      <div>
        <h2 className="text-2xl font-bold break-words text-primary-ink">
          {t(profile.titleKey)}
        </h2>
        <p className="mt-1 text-sm break-words text-muted-ink">
          {t(profile.subtitleKey)}
        </p>
      </div>

      <div
        className="grid gap-3 sm:grid-cols-2"
        data-hunter-category={selectedCategory ?? ""}
      >
        {profile.flips.map((card) => {
          const flipped = traits[card.key] === card.back.value;
          return (
            <FlipCard
              key={`${selectedCategory}-${card.key}`}
              labelFront={t(card.front.labelKey)}
              labelBack={t(card.back.labelKey)}
              flipped={flipped}
              onFlip={() => onFlip(card)}
            />
          );
        })}
      </div>

      <button
        type="button"
        className="min-h-11 w-full rounded-full bg-pop-coral text-sm font-semibold text-white"
        data-testid="hunter-continue"
        onClick={() => {
          showToast(t("hunter.saved"));
          setScreen("hypeDial");
        }}
      >
        {t("hunter.continue")}
      </button>
    </section>
  );
}
