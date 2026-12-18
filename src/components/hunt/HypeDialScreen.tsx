"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import {
  DROP_PREFECTURES,
  type LiveAreaRow,
  type PrefectureCode,
} from "@/lib/areas/prefectures";
import { filterTokyoAreas } from "@/lib/areas/tokyoAreas";
import { microFeedback } from "@/lib/motion/presets";
import { useAppStore, type TimeframeChip } from "@/store/useAppStore";

const CHIPS: TimeframeChip[] = [
  "ai",
  "now",
  "weekend",
  "trip",
  "upcoming",
  "ending",
];

function prefLabel(code: PrefectureCode, t: (key: string) => string) {
  const key =
    code === "TOKYO"
      ? "hype.prefTokyo"
      : code === "KANAGAWA"
        ? "hype.prefKanagawa"
        : code === "CHIBA"
          ? "hype.prefChiba"
          : "hype.prefSaitama";
  return t(key);
}

export function HypeDialScreen() {
  const { t, lang } = useI18n();
  const hypeEnergy = useAppStore((s) => s.hypeEnergy);
  const setHypeEnergy = useAppStore((s) => s.setHypeEnergy);
  const timeframe = useAppStore((s) => s.timeframe);
  const setTimeframe = useAppStore((s) => s.setTimeframe);
  const areaScope = useAppStore((s) => s.areaScope);
  const setAreaScope = useAppStore((s) => s.setAreaScope);
  const prefectureCode = useAppStore((s) => s.prefectureCode);
  const setPrefectureCode = useAppStore((s) => s.setPrefectureCode);
  const tokyoAreaCode = useAppStore((s) => s.tokyoAreaCode);
  const setTokyoAreaCode = useAppStore((s) => s.setTokyoAreaCode);
  const tripStart = useAppStore((s) => s.tripStart);
  const tripEnd = useAppStore((s) => s.tripEnd);
  const setTripRange = useAppStore((s) => s.setTripRange);
  const setScreen = useAppStore((s) => s.setScreen);

  const [liveAreas, setLiveAreas] = useState<LiveAreaRow[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const scopeParam =
      prefectureCode === "TOKYO" && areaScope !== "all"
        ? `&scope=${areaScope}`
        : "";
    void fetch(`/api/areas?prefecture=${prefectureCode}${scopeParam}`)
      .then((res) => res.json())
      .then((json: { ok?: boolean; areas?: LiveAreaRow[] }) => {
        if (cancelled) return;
        if (json.ok && Array.isArray(json.areas) && json.areas.length > 0) {
          setLiveAreas(json.areas);
        } else {
          setLiveAreas(null);
        }
      })
      .catch(() => {
        if (!cancelled) setLiveAreas(null);
      });
    return () => {
      cancelled = true;
    };
  }, [prefectureCode, areaScope]);

  const tint =
    hypeEnergy < 40
      ? "bg-coral-glow/50"
      : hypeEnergy < 70
        ? "bg-mint-glow/60"
        : "bg-[#DBEAFE]";

  const waveY = useMemo(() => 100 - hypeEnergy, [hypeEnergy]);
  const smile =
    hypeEnergy < 40
      ? "M28 40 Q40 36 52 40"
      : hypeEnergy < 70
        ? "M28 38 Q40 42 52 38"
        : "M28 36 Q40 48 52 36";

  const fallbackAreas = filterTokyoAreas(areaScope).map((a) => ({
    code: a.code,
    prefectureCode: "TOKYO" as const,
    areaType: a.kind,
    nameJa: a.nameJa,
    nameEn: a.nameEn,
    nameKo: a.nameKo,
  }));
  const areas =
    liveAreas && liveAreas.length > 0
      ? liveAreas
      : prefectureCode === "TOKYO"
        ? fallbackAreas
        : [];

  const areaLabel = (code: string) => {
    const area = areas.find((a) => a.code === code);
    if (!area) return code;
    return lang === "ja"
      ? area.nameJa
      : lang === "ko"
        ? area.nameKo
        : area.nameEn;
  };

  return (
    <section
      className={`space-y-5 rounded-3xl p-4 ${tint}`}
      data-testid="screen-hypeDial"
    >
      <div>
        <h2 className="text-2xl font-bold text-primary-ink">{t("hype.title")}</h2>
        <p className="mt-1 text-sm text-muted-ink">{t("hype.subtitle")}</p>
      </div>

      <div className="mx-auto flex max-w-xs flex-col items-center">
        <div className="relative h-56 w-56 overflow-hidden rounded-full border border-black/5 bg-white shadow-[0_10px_28px_rgba(15,23,42,0.08)]">
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
            <defs>
              <clipPath id="hype-dial-clip">
                <circle cx="100" cy="100" r="90" />
              </clipPath>
            </defs>
            <circle cx="100" cy="100" r="90" fill="#F8FAFC" />
            <g clipPath="url(#hype-dial-clip)">
              <motion.rect
                x="0"
                width="200"
                height="200"
                fill="#FF5E6C"
                animate={{ y: waveY * 1.4 }}
                transition={{ type: "spring", stiffness: 140, damping: 20 }}
                opacity={0.75}
              />
              <motion.path
                d={`M0 ${waveY * 1.4 + 20} Q50 ${waveY * 1.4 - 8} 100 ${waveY * 1.4 + 16} T200 ${waveY * 1.4 + 10} V200 H0 Z`}
                fill="#2DD4BF"
                animate={{
                  d: `M0 ${waveY * 1.4 + 20} Q50 ${waveY * 1.4 - 8} 100 ${waveY * 1.4 + 16} T200 ${waveY * 1.4 + 10} V200 H0 Z`,
                }}
              />
            </g>
            <g transform="translate(60 55)">
              <circle cx="40" cy="28" r="22" fill="#FFE4E6" />
              <circle cx="32" cy="24" r="2.5" fill="#0F172A" />
              <circle cx="48" cy="24" r="2.5" fill="#0F172A" />
              <motion.path
                d={smile}
                fill="transparent"
                stroke="#0F172A"
                strokeWidth="3"
                strokeLinecap="round"
                animate={{ d: smile }}
              />
            </g>
          </svg>
          <div className="absolute inset-x-0 bottom-6 text-center text-2xl font-bold tabular-nums text-primary-ink">
            {hypeEnergy}%
          </div>
        </div>

        <label className="mt-4 w-full text-sm font-medium text-primary-ink">
          {t("hype.slider")}
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={hypeEnergy}
            onChange={(e) => setHypeEnergy(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--pop-coral)]"
            data-testid="hype-slider"
          />
        </label>
        <p className="mt-2 text-center text-xs text-muted-ink">
          {hypeEnergy <= 30
            ? t("hype.hintLow")
            : hypeEnergy >= 80
              ? t("hype.hintHigh")
              : t("hype.hintMid")}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CHIPS.map((chip) => {
          const active = timeframe === chip;
          return (
            <motion.button
              key={chip}
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={microFeedback}
              className={`relative min-h-11 overflow-hidden rounded-full px-3 text-sm font-semibold ${
                active ? "bg-primary-ink text-white" : "bg-white text-primary-ink"
              } ${chip === "ai" ? "ring-2 ring-pop-coral/40" : ""}`}
              data-testid={`timeframe-${chip}`}
              onClick={() => setTimeframe(chip)}
            >
              {chip === "ai" ? (
                <span className="absolute inset-0 animate-pulse rounded-full bg-pop-coral/15" />
              ) : null}
              <span className="relative">
                {t(
                  chip === "ai"
                    ? "hype.chipAi"
                    : chip === "now"
                      ? "hype.chipNow"
                      : chip === "weekend"
                        ? "hype.chipWeekend"
                        : chip === "trip"
                          ? "hype.chipTrip"
                          : chip === "upcoming"
                            ? "hype.chipUpcoming"
                            : "hype.chipEnding",
                )}
              </span>
            </motion.button>
          );
        })}
      </div>

      {timeframe === "trip" ? (
        <div
          className="grid gap-3 rounded-2xl bg-white/85 p-3 sm:grid-cols-2"
          data-testid="trip-date-picker"
        >
          <label className="text-sm font-medium text-primary-ink">
            {t("hype.tripStart")}
            <input
              type="date"
              className="mt-1 min-h-11 w-full rounded-xl border border-black/10 bg-canvas px-3"
              value={tripStart ?? ""}
              onChange={(e) => setTripRange(e.target.value || null, tripEnd)}
            />
          </label>
          <label className="text-sm font-medium text-primary-ink">
            {t("hype.tripEnd")}
            <input
              type="date"
              className="mt-1 min-h-11 w-full rounded-xl border border-black/10 bg-canvas px-3"
              value={tripEnd ?? ""}
              onChange={(e) => setTripRange(tripStart, e.target.value || null)}
            />
          </label>
        </div>
      ) : null}

      <div className="rounded-2xl bg-white/85 p-3" data-testid="area-picker">
        <p className="text-sm font-semibold text-primary-ink">
          {t("hype.areaTitle")}
        </p>
        <div className="mt-2 flex flex-wrap gap-2" data-testid="pref-picker">
          {DROP_PREFECTURES.map((code) => {
            const active = prefectureCode === code;
            return (
              <button
                key={code}
                type="button"
                className={`min-h-11 rounded-full px-3 text-xs font-semibold ${
                  active
                    ? "bg-primary-ink text-white"
                    : "bg-canvas text-primary-ink"
                }`}
                data-testid={`pref-${code.toLowerCase()}`}
                onClick={() => setPrefectureCode(code)}
              >
                {prefLabel(code, t)}
              </button>
            );
          })}
        </div>

        {prefectureCode === "TOKYO" ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {(["all", "wards", "cities"] as const).map((scope) => (
              <button
                key={scope}
                type="button"
                className={`min-h-11 rounded-full px-3 text-xs font-semibold ${
                  areaScope === scope
                    ? "bg-pop-coral text-white"
                    : "bg-canvas text-primary-ink"
                }`}
                data-testid={`area-scope-${scope}`}
                onClick={() => {
                  setAreaScope(scope);
                  setTokyoAreaCode(null);
                }}
              >
                {scope === "all"
                  ? t("hype.areaAll")
                  : scope === "wards"
                    ? t("hype.areaWards")
                    : t("hype.areaCities")}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-3 flex max-h-36 flex-wrap gap-2 overflow-y-auto">
          {areas.map((area) => {
            const active = tokyoAreaCode === area.code;
            return (
              <button
                key={area.code}
                type="button"
                className={`min-h-9 rounded-full px-3 text-xs font-medium ${
                  active
                    ? "bg-primary-ink text-white"
                    : "border border-black/10 bg-white text-primary-ink"
                }`}
                data-testid={`area-${area.code}`}
                onClick={() => setTokyoAreaCode(active ? null : area.code)}
              >
                {lang === "ja"
                  ? area.nameJa
                  : lang === "ko"
                    ? area.nameKo
                    : area.nameEn}
              </button>
            );
          })}
        </div>
        {tokyoAreaCode ? (
          <p className="mt-2 text-xs text-muted-ink">
            10km · {areaLabel(tokyoAreaCode)}
          </p>
        ) : (
          <p className="mt-2 text-xs text-muted-ink">{t("hype.areaHint")}</p>
        )}
      </div>

      <button
        type="button"
        className="min-h-11 w-full rounded-full bg-pop-coral text-sm font-semibold text-white"
        data-testid="hype-continue"
        onClick={() => setScreen("aiLoading")}
      >
        {t("hype.continue")}
      </button>
    </section>
  );
}
