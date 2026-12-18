"use client";

import { formatJpyRange, type MockDrop } from "@/lib/drops/mockDrops";
import { useI18n } from "@/hooks/useI18n";
import { useAppStore } from "@/store/useAppStore";

function localizedTitle(drop: MockDrop, lang: "ja" | "en" | "ko") {
  return lang === "ja"
    ? drop.titleJa
    : lang === "ko"
      ? drop.titleKo
      : drop.titleEn;
}

function localizedBrand(drop: MockDrop, lang: "ja" | "en" | "ko") {
  return lang === "ja"
    ? drop.brandJa
    : lang === "ko"
      ? drop.brandKo
      : drop.brandEn;
}

function localizedArea(drop: MockDrop, lang: "ja" | "en" | "ko") {
  return lang === "ja"
    ? drop.areaJa
    : lang === "ko"
      ? drop.areaKo
      : drop.areaEn;
}

export function DropBagScreen() {
  const { t, lang } = useI18n();
  const bagDrops = useAppStore((s) => s.bagDrops);
  const removeSavedDrop = useAppStore((s) => s.removeSavedDrop);
  const setSelectedDropId = useAppStore((s) => s.setSelectedDropId);
  const setScreen = useAppStore((s) => s.setScreen);

  return (
    <section
      className="mx-auto max-w-lg space-y-4"
      data-testid="screen-dropBag"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-primary-ink">
            {t("dropBag.title")}
          </h2>
          <p className="mt-1 text-sm text-muted-ink">{t("dropBag.subtitle")}</p>
        </div>
        <button
          type="button"
          className="min-h-11 shrink-0 rounded-full border border-black/10 bg-white px-3 text-xs font-semibold text-primary-ink"
          onClick={() => setScreen("lobby")}
        >
          {t("nav.lobby")}
        </button>
      </div>

      {bagDrops.length === 0 ? (
        <div
          className="rounded-3xl bg-white p-6 text-center shadow-sm"
          data-testid="drop-bag-empty"
        >
          <p className="text-sm text-muted-ink">{t("dropBag.empty")}</p>
          <button
            type="button"
            className="mt-4 min-h-11 rounded-full bg-pop-coral px-4 text-sm font-semibold text-white"
            onClick={() => setScreen("lobby")}
          >
            {t("dropBag.huntCta")}
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {bagDrops.map((drop) => (
            <li key={drop.id}>
              <article className="rounded-3xl border border-black/5 bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-pop-coral">
                  {localizedBrand(drop, lang)}
                </p>
                <h3 className="mt-1 text-lg font-bold text-primary-ink">
                  {localizedTitle(drop, lang)}
                </h3>
                <p className="mt-1 text-xs text-muted-ink">
                  {localizedArea(drop, lang)} ·{" "}
                  {formatJpyRange(drop.priceMinJpy, drop.priceMaxJpy)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="min-h-11 rounded-full bg-primary-ink px-4 text-xs font-semibold text-white"
                    data-testid={`drop-bag-open-${drop.id}`}
                    onClick={() => {
                      setSelectedDropId(drop.id);
                      setScreen("dropDossier");
                    }}
                  >
                    {t("dropBag.open")}
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-full border border-black/10 bg-canvas px-4 text-xs font-semibold text-primary-ink"
                    data-testid={`drop-bag-remove-${drop.id}`}
                    onClick={() => removeSavedDrop(drop.id)}
                  >
                    {t("dropBag.remove")}
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
