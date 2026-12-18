"use client";

import { useI18n } from "@/hooks/useI18n";
import { useAppStore } from "@/store/useAppStore";

const BADGE_CATALOG = [
  { id: "deck_curator", key: "badges.deckCurator" },
  { id: "secret_scout", key: "badges.secretScout" },
  { id: "drop_hunter", key: "badges.dropHunter" },
  { id: "tokyo_collector", key: "badges.tokyoCollector" },
] as const;

export function CollectorPassportScreen() {
  const { t, lang } = useI18n();
  const xp = useAppStore((s) => s.xp);
  const level = useAppStore((s) => s.level);
  const passportEntries = useAppStore((s) => s.passportEntries);
  const removePassportEntry = useAppStore((s) => s.removePassportEntry);

  return (
    <section className="mx-auto max-w-lg space-y-4" data-testid="screen-collectorPassport">
      <h2 className="text-2xl font-bold text-primary-ink">{t("passport.title")}</h2>
      <div className="rounded-3xl bg-white p-4 shadow-sm">
        <p className="text-sm text-muted-ink">
          {t("common.level")} {level} · {xp} XP
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas">
          <div
            className="h-full rounded-full bg-pop-coral"
            style={{ width: `${(xp % 500) / 5}%` }}
          />
        </div>
      </div>

      {passportEntries.length === 0 ? (
        <p className="text-sm text-muted-ink">{t("passport.empty")}</p>
      ) : (
        passportEntries.map((entry) => (
          <article
            key={entry.dropId}
            className="rounded-3xl border border-black/5 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-pop-coral">
              {entry.stampLabel}
            </p>
            <h3 className="mt-1 text-lg font-bold text-primary-ink">
              {lang === "ja"
                ? entry.titleJa
                : lang === "ko"
                  ? entry.titleKo
                  : entry.titleEn}
            </h3>
            <p className="mt-1 text-xs text-muted-ink">
              +{entry.xpAwarded} XP · {new Date(entry.tornAt).toLocaleString()}
            </p>
            <button
              type="button"
              className="mt-3 text-xs font-semibold text-muted-ink underline"
              onClick={() => removePassportEntry(entry.dropId)}
            >
              {t("common.cancel")}
            </button>
          </article>
        ))
      )}
    </section>
  );
}

export function BadgesScreen() {
  const { t } = useI18n();
  const badges = useAppStore((s) => s.badges);

  return (
    <section className="mx-auto max-w-lg space-y-4" data-testid="screen-badges">
      <h2 className="text-2xl font-bold text-primary-ink">{t("badges.title")}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {BADGE_CATALOG.map((badge) => {
          const unlocked = badges.includes(badge.id);
          return (
            <div
              key={badge.id}
              className={`rounded-3xl p-4 shadow-sm ${
                unlocked ? "bg-coral-glow" : "bg-white opacity-60"
              }`}
              data-testid={`badge-${badge.id}`}
            >
              <p className="text-sm font-bold text-primary-ink">{t(badge.key)}</p>
              <p className="mt-1 text-xs text-muted-ink">
                {unlocked ? "UNLOCKED" : "LOCKED"}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
