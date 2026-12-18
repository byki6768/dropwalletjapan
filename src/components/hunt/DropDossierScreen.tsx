"use client";

import confetti from "canvas-confetti";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { Scissors } from "lucide-react";
import { useMemo, useState } from "react";
import { HybridDropMap } from "@/components/map/HybridDropMap";
import { useI18n } from "@/hooks/useI18n";
import { MOCK_DROPS, formatJpyRange } from "@/lib/drops/mockDrops";
import { buildRouteCandidates } from "@/lib/maps/routePlanner";
import { ticketSpring } from "@/lib/motion/presets";
import { useAppStore } from "@/store/useAppStore";

export function DropDossierScreen() {
  const { t, lang } = useI18n();
  const selectedDropId = useAppStore((s) => s.selectedDropId);
  const deckDrops = useAppStore((s) => s.deckDrops);
  const bagDropsStore = useAppStore((s) => s.bagDrops);
  const savedDrops = useAppStore((s) => s.savedDrops);
  const soldOutReports = useAppStore((s) => s.soldOutReports);
  const reportSoldOut = useAppStore((s) => s.reportSoldOut);
  const awardXp = useAppStore((s) => s.awardXp);
  const addPassportEntry = useAppStore((s) => s.addPassportEntry);
  const unlockBadge = useAppStore((s) => s.unlockBadge);
  const pushExploration = useAppStore((s) => s.pushExploration);
  const setRoutePlans = useAppStore((s) => s.setRoutePlans);
  const routePlans = useAppStore((s) => s.routePlans);
  const showToast = useAppStore((s) => s.showToast);
  const setScreen = useAppStore((s) => s.setScreen);

  const drop =
    deckDrops.find((d) => d.id === selectedDropId) ??
    bagDropsStore.find((d) => d.id === selectedDropId) ??
    MOCK_DROPS.find((d) => d.id === selectedDropId) ??
    MOCK_DROPS[0];

  const [torn, setTorn] = useState(false);
  const [stamp, setStamp] = useState(false);
  const [xpFloat, setXpFloat] = useState<number | null>(null);
  const [activeRoute, setActiveRoute] = useState(1);
  const [travelMode, setTravelMode] = useState<
    "transit" | "walking" | "driving" | "ai"
  >("ai");

  const tearX = useMotionValue(0);
  const tearFillWidth = useTransform(tearX, [0, 280], ["0%", "100%"]);

  const title =
    lang === "ja" ? drop.titleJa : lang === "ko" ? drop.titleKo : drop.titleEn;
  const brand =
    lang === "ja" ? drop.brandJa : lang === "ko" ? drop.brandKo : drop.brandEn;
  const summary =
    lang === "ja"
      ? drop.summaryJa
      : lang === "ko"
        ? drop.summaryKo
        : drop.summaryEn;

  const entryGuide = useMemo(() => {
    const method = drop.entryMethod;
    if (lang === "ja") {
      if (method === "raffle") return ["事前抽選にエントリー", "当選メールを確認", "指定時間に受取"];
      if (method === "numbered_ticket") return ["開場前に整理券配布場所へ", "番号順に整列", "時間内に入場"];
      if (method === "fcfs") return ["開店と同時に並ぶ", "在庫確認", "購入上限をチェック"];
      if (method === "booking") return ["公式サイトで予約", "予約確認画面を保存", "時間厳守で来店"];
      return ["自由入場", "混雑時は入場制限に注意", "公式SNSで当日情報確認"];
    }
    if (lang === "ko") {
      if (method === "raffle") return ["사전추첨 응모", "당첨 메일 확인", "지정 시간에 수령"];
      if (method === "numbered_ticket") return ["오픈 전 정리권 배포처로", "번호 순 대기", "시간 내 입장"];
      if (method === "fcfs") return ["오픈런 대기", "재고 확인", "구매 한도 체크"];
      if (method === "booking") return ["공식 사이트 예약", "예약 확인 저장", "시간 엄수 방문"];
      return ["자유 입장", "혼잡 시 제한 주의", "공식 SNS 당일 정보 확인"];
    }
    if (method === "raffle") return ["Enter the raffle", "Watch for win email", "Pick up at assigned time"];
    if (method === "numbered_ticket") return ["Get numbered ticket before open", "Queue by number", "Enter within your window"];
    if (method === "fcfs") return ["Queue at open", "Check live stock", "Respect purchase limits"];
    if (method === "booking") return ["Book on official site", "Save confirmation", "Arrive on time"];
    return ["Walk in freely", "Watch capacity limits", "Check official SNS same-day"];
  }, [drop.entryMethod, lang]);

  const bagDrops = useMemo(() => {
    const fromBag =
      bagDropsStore.length > 0
        ? bagDropsStore
        : MOCK_DROPS.filter((d) => savedDrops.includes(d.id));
    const merged = [drop, ...fromBag.filter((d) => d.id !== drop.id)];
    return merged.slice(0, 5);
  }, [drop, bagDropsStore, savedDrops]);

  const pins = bagDrops.map((d) => ({
    id: d.id,
    lat: d.lat,
    lng: d.lng,
    label: lang === "ja" ? d.titleJa : lang === "ko" ? d.titleKo : d.titleEn,
  }));

  const completeTear = () => {
    if (torn) return;
    setTorn(true);
    setStamp(true);
    try {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 } });
    } catch {
      /* decorative */
    }
    awardXp(150);
    setXpFloat(150);
    unlockBadge("tokyo_collector");
    addPassportEntry({
      dropId: drop.id,
      tornAt: new Date().toISOString(),
      stampLabel: "COPPED! / VISITED",
      xpAwarded: 150,
      titleJa: drop.titleJa,
      titleEn: drop.titleEn,
      titleKo: drop.titleKo,
      releaseAt: drop.releaseAt,
    });
    pushExploration({ label: title, kind: "drop" });
    showToast(t("dossier.tornToast"));
    window.setTimeout(() => setXpFloat(null), 1800);
  };

  const onReport = () => {
    const count = reportSoldOut(drop.id);
    setXpFloat(20);
    showToast(
      count >= 3 ? t("dossier.soldOutFlipped") : t("dossier.reportToast"),
    );
    window.setTimeout(() => setXpFloat(null), 1600);
  };

  const onLetsGo = () => {
    const plans = buildRouteCandidates(bagDrops, travelMode);
    setRoutePlans(plans);
    setActiveRoute(1);
    showToast(t("dossier.routesReady"));
  };

  return (
    <section className="mx-auto w-full max-w-3xl space-y-4 pb-8" data-testid="screen-dropDossier">
      <motion.div
        className="relative h-48 overflow-hidden rounded-3xl"
        layoutId={`drop-card-${drop.id}`}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={ticketSpring}
        style={{
          background: `linear-gradient(135deg, #FF5E6C, #8B5CF6), radial-gradient(circle at 30% 20%, #FFE4E6, transparent 50%)`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
            {brand}
          </p>
          <h1 className="mt-1 text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-white/85">
            {formatJpyRange(drop.priceMinJpy, drop.priceMaxJpy)} · {drop.distanceKm.toFixed(1)}km
          </p>
        </div>
      </motion.div>

      <div className="rounded-3xl bg-white p-4 shadow-[0_10px_28px_rgba(15,23,42,0.06)]">
        <h2 className="text-lg font-bold text-primary-ink">{t("dossier.entryStrategy")}</h2>
        <p className="mt-2 text-sm text-muted-ink">{summary}</p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-primary-ink">
          {entryGuide.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted-ink">
          JST {new Date(drop.releaseAt).toLocaleString()}
        </p>
      </div>

      <HybridDropMap
        center={{ lat: drop.lat, lng: drop.lng }}
        radiusKm={10}
        pins={pins}
      />

      <div className="rounded-3xl bg-white p-4 shadow-[0_10px_28px_rgba(15,23,42,0.06)]" data-testid="route-planner">
        <h2 className="text-lg font-bold text-primary-ink">{t("dossier.routeTitle")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["ai", "transit", "walking", "driving"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`min-h-11 rounded-full px-3 text-xs font-semibold ${
                travelMode === mode
                  ? "bg-primary-ink text-white"
                  : "bg-canvas text-primary-ink"
              }`}
              onClick={() => setTravelMode(mode)}
            >
              {t(`dossier.mode.${mode}`)}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="mt-3 min-h-11 w-full rounded-full bg-pop-coral text-sm font-semibold text-white"
          data-testid="lets-go"
          onClick={onLetsGo}
        >
          {t("dossier.letsGo")}
        </button>

        {routePlans.length ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {routePlans.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  className={`min-h-10 rounded-full px-3 text-xs font-semibold ${
                    activeRoute === plan.id
                      ? "bg-pop-coral text-white"
                      : "border border-black/10 bg-white"
                  }`}
                  onClick={() => setActiveRoute(plan.id)}
                >
                  {plan.title}
                </button>
              ))}
            </div>
            {routePlans
              .filter((p) => p.id === activeRoute)
              .map((plan) => (
                <div key={plan.id} className="rounded-2xl bg-canvas p-3 text-sm">
                  <p className="font-semibold text-primary-ink">
                    {plan.travelMin} min travel · {plan.stops.length} stops
                  </p>
                  <ul className="mt-2 space-y-1 text-muted-ink">
                    {plan.stops.map((stop) => (
                      <li key={`${plan.id}-${stop.name}`}>
                        {stop.name} ({stop.stayMin}m)
                      </li>
                    ))}
                  </ul>
                  <a
                    href={plan.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center rounded-full bg-primary-ink px-4 text-xs font-semibold text-white"
                    data-testid="multi-waypoint-maps"
                  >
                    {t("dossier.openMultiMaps")}
                  </a>
                </div>
              ))}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        className="min-h-11 w-full rounded-full border border-amber-300 bg-amber-50 text-sm font-semibold text-amber-900"
        data-testid="report-sold-out"
        onClick={onReport}
      >
        {t("dossier.reportSoldOut")} · {soldOutReports[drop.id] ?? 0}/3
      </button>

      <div className="relative overflow-hidden rounded-3xl border border-dashed border-pop-coral/40 bg-white p-4" data-testid="tear-ticket">
        <p className="text-sm font-semibold text-primary-ink">{t("dossier.tearHint")}</p>
        <div className="relative mt-4 h-12 rounded-full bg-canvas">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-pop-coral/30"
            style={{ width: tearFillWidth }}
          />
          <motion.button
            type="button"
            className="absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-pop-coral text-white shadow-lg"
            style={{ x: tearX }}
            drag="x"
            dragConstraints={{ left: 0, right: 280 }}
            dragElastic={0.05}
            onDragEnd={(_, info) => {
              if (info.offset.x / 280 >= 0.92 || tearX.get() / 280 >= 0.92) {
                completeTear();
              } else {
                tearX.set(0);
              }
            }}
            aria-label="Tear ticket"
            data-testid="tear-handle"
          >
            <Scissors size={16} />
          </motion.button>
        </div>
        <button
          type="button"
          className="mt-3 text-xs font-semibold text-pop-coral underline"
          data-testid="tear-complete"
          onClick={completeTear}
        >
          {t("dossier.tearFallback")}
        </button>

        {stamp ? (
          <motion.div
            className="pointer-events-none absolute right-6 top-8 rotate-[-12deg] rounded-lg border-4 border-red-500 px-3 py-2 text-lg font-black text-red-500"
            initial={{ scale: 2.4, rotate: -22, opacity: 0 }}
            animate={{ scale: 1, rotate: -6, opacity: 1 }}
            transition={ticketSpring}
            data-testid="rubber-stamp"
          >
            COPPED!
          </motion.div>
        ) : null}
      </div>

      {xpFloat ? (
        <motion.p
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-primary-ink px-4 py-2 text-sm font-bold text-white"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          data-testid="xp-float"
        >
          +{xpFloat} XP
        </motion.p>
      ) : null}

      <button
        type="button"
        className="min-h-11 w-full rounded-full bg-canvas text-sm font-semibold"
        onClick={() => setScreen("swipeDeck")}
      >
        {t("common.back")}
      </button>
    </section>
  );
}
