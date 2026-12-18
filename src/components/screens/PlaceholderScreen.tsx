"use client";

import { useI18n } from "@/hooks/useI18n";
import { useAppStore } from "@/store/useAppStore";

export function PlaceholderScreen({
  titleKey,
  bodyKey = "common.comingSoon",
}: {
  titleKey: string;
  bodyKey?: string;
}) {
  const { t } = useI18n();
  const setScreen = useAppStore((s) => s.setScreen);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight text-primary-ink">{t(titleKey)}</h1>
      <p className="text-sm text-muted-ink">{t(bodyKey)}</p>
      <button
        type="button"
        className="min-h-11 w-fit rounded-full bg-primary-ink px-5 text-sm font-semibold text-white"
        onClick={() => setScreen("lobby")}
      >
        {t("nav.lobby")}
      </button>
    </div>
  );
}
