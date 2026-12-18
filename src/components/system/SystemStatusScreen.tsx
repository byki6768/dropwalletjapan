"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/hooks/useI18n";

type StatusPayload = {
  mode: string;
  sources: number;
  lastCrawlMinutes: number | null;
  dropCount: number;
  soldOutCount: number;
  lastStatus?: string | null;
};

export function SystemStatusScreen() {
  const { t } = useI18n();
  const [status, setStatus] = useState<StatusPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/system/status")
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json?.ok) {
          setStatus({
            mode: json.mode,
            sources: json.sources ?? 0,
            lastCrawlMinutes: json.lastCrawlMinutes ?? null,
            dropCount: json.dropCount ?? 0,
            soldOutCount: json.soldOutCount ?? 0,
            lastStatus: json.lastStatus ?? null,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setStatus(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const freshness =
    status?.lastCrawlMinutes != null
      ? `${status.lastCrawlMinutes} min ago`
      : status?.mode === "live"
        ? "waiting for first crawl"
        : "1–3h hot crawl (mock)";

  return (
    <section className="mx-auto max-w-lg space-y-4" data-testid="screen-systemStatus">
      <h2 className="text-2xl font-bold text-primary-ink">{t("system.title")}</h2>
      <p className="text-sm text-muted-ink">
        crawl_sources · target_apps ⊃ dropwallet · {status?.mode ?? "loading"}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label={t("system.freshness")} value={freshness} />
        <StatCard label="Drops" value={String(status?.dropCount ?? "—")} />
        <StatCard
          label={t("system.soldOutDetect")}
          value={String(status?.soldOutCount ?? "—")}
        />
        <StatCard label="Sources" value={String(status?.sources ?? "—")} />
      </div>

      <div className="rounded-3xl bg-white p-4 text-sm shadow-sm">
        <p className="font-semibold text-primary-ink">Last hot crawl</p>
        <p className="mt-1 text-muted-ink">
          {status?.lastStatus
            ? `status=${status.lastStatus}`
            : "ETag 304 savings active when crawler runs"}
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
