"use client";

import { useI18n } from "@/hooks/useI18n";

const MOCK_STATUS = {
  sources: 4,
  lastCrawlMinutes: 48,
  http304Rate: 72,
  soldOutDetections: 3,
  freshnessLabel: "1–3h hot crawl",
};

export function SystemStatusScreen() {
  const { t } = useI18n();

  return (
    <section className="mx-auto max-w-lg space-y-4" data-testid="screen-systemStatus">
      <h2 className="text-2xl font-bold text-primary-ink">{t("system.title")}</h2>
      <p className="text-sm text-muted-ink">
        crawl_sources · target_apps ⊃ dropwallet · mock pipeline view
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label={t("system.freshness")} value={MOCK_STATUS.freshnessLabel} />
        <StatCard
          label={t("system.http304")}
          value={`${MOCK_STATUS.http304Rate}%`}
        />
        <StatCard
          label={t("system.soldOutDetect")}
          value={String(MOCK_STATUS.soldOutDetections)}
        />
        <StatCard label="Sources" value={String(MOCK_STATUS.sources)} />
      </div>

      <div className="rounded-3xl bg-white p-4 text-sm shadow-sm">
        <p className="font-semibold text-primary-ink">Last hot crawl</p>
        <p className="mt-1 text-muted-ink">
          {MOCK_STATUS.lastCrawlMinutes} min ago · ETag 304 savings active
        </p>
      </div>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm">
      <p className="text-xs text-muted-ink">{label}</p>
      <p className="mt-2 text-xl font-bold text-primary-ink">{value}</p>
    </div>
  );
}
