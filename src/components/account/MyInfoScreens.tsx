"use client";

import { motion } from "framer-motion";
import { Bell, CalendarDays, FileText, History } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import { useAppStore } from "@/store/useAppStore";

const shake = { x: [0, -8, 8, -6, 6, 0] };

export function MyInfoGateScreen() {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const setScreen = useAppStore((s) => s.setScreen);
  const setMemberLockOpen = useAppStore((s) => s.setMemberLockOpen);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (user.authKind !== "member") {
      setMemberLockOpen(true);
      setScreen("lobby");
    }
  }, [user.authKind, setMemberLockOpen, setScreen]);

  if (user.authKind !== "member") return null;

  const verify = () => {
    if (password.trim().length < 4 && password.trim() !== "demo") {
      setError(t("myInfo.passwordMismatch"));
      setShakeKey((v) => v + 1);
      return;
    }
    setScreen("myInfo");
  };

  return (
    <section
      className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-[0_10px_28px_rgba(15,23,42,0.06)]"
      data-testid="screen-myInfoGate"
    >
      <h2 className="text-2xl font-bold text-primary-ink">{t("myInfo.gateTitle")}</h2>
      <p className="mt-2 text-sm text-muted-ink">{t("myInfo.gateBody")}</p>
      <motion.div key={shakeKey} animate={error ? shake : undefined} className="mt-5">
        <input
          type="password"
          className="min-h-11 w-full rounded-2xl border border-black/10 bg-canvas px-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("auth.password")}
          data-testid="myinfo-password"
        />
        {error ? (
          <p className="mt-2 text-sm text-[#DC2626]" data-testid="myinfo-error">
            {error}
          </p>
        ) : null}
      </motion.div>
      <button
        type="button"
        className="mt-5 min-h-11 w-full rounded-full bg-pop-coral text-sm font-semibold text-white"
        data-testid="myinfo-unlock"
        onClick={verify}
      >
        {t("myInfo.unlock")}
      </button>
    </section>
  );
}

export function MyInfoScreen() {
  const { t, lang } = useI18n();
  const vault = useAppStore((s) => s.vault);
  const setVault = useAppStore((s) => s.setVault);
  const explorationHistory = useAppStore((s) => s.explorationHistory);
  const passportEntries = useAppStore((s) => s.passportEntries);
  const alarmPrefs = useAppStore((s) => s.alarmPrefs);
  const setAlarmPrefs = useAppStore((s) => s.setAlarmPrefs);
  const showToast = useAppStore((s) => s.showToast);
  const [tab, setTab] = useState<"vault" | "history" | "calendar">("vault");

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(
      lang === "ja" ? "ja" : lang === "ko" ? "ko" : "en",
      { month: "long", year: "numeric" },
    ).format(new Date());
  }, [lang]);

  return (
    <section className="mx-auto max-w-lg space-y-4" data-testid="screen-myInfo">
      <h2 className="text-2xl font-bold text-primary-ink">{t("myInfo.title")}</h2>

      <div className="flex gap-2">
        {(
          [
            ["vault", "myInfo.tabProfile", FileText],
            ["history", "myInfo.tabHistory", History],
            ["calendar", "myInfo.tabCalendar", CalendarDays],
          ] as const
        ).map(([id, key, Icon]) => (
          <button
            key={id}
            type="button"
            className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-full text-xs font-semibold ${
              tab === id ? "bg-pop-coral text-white" : "bg-white text-primary-ink"
            }`}
            onClick={() => setTab(id)}
          >
            <Icon size={14} />
            {t(key)}
          </button>
        ))}
      </div>

      {tab === "vault" ? (
        <div className="space-y-3 rounded-3xl bg-white p-4 shadow-sm">
          <label className="block text-sm font-medium">
            {t("myInfo.personalNotes")}
            <textarea
              className="mt-1 min-h-24 w-full rounded-2xl border border-black/10 bg-canvas p-3"
              value={vault.personalNotes}
              onChange={(e) => setVault({ personalNotes: e.target.value })}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              {t("myInfo.shoeSize")}
              <input
                className="mt-1 min-h-11 w-full rounded-2xl border border-black/10 bg-canvas px-3"
                value={vault.shoeSize}
                onChange={(e) => setVault({ shoeSize: e.target.value })}
              />
            </label>
            <label className="block text-sm font-medium">
              {t("myInfo.apparelSize")}
              <input
                className="mt-1 min-h-11 w-full rounded-2xl border border-black/10 bg-canvas px-3"
                value={vault.apparelSize}
                onChange={(e) => setVault({ apparelSize: e.target.value })}
              />
            </label>
          </div>
          <label className="block text-sm font-medium">
            {t("myInfo.raffleNotes")}
            <textarea
              className="mt-1 min-h-20 w-full rounded-2xl border border-black/10 bg-canvas p-3"
              value={vault.raffleNotes}
              onChange={(e) => setVault({ raffleNotes: e.target.value })}
            />
          </label>
          <button
            type="button"
            className="min-h-11 w-full rounded-full bg-primary-ink text-sm font-semibold text-white"
            onClick={() => showToast(t("myInfo.vaultSaved"))}
          >
            {t("common.save")}
          </button>
        </div>
      ) : null}

      {tab === "history" ? (
        <div className="space-y-2 rounded-3xl bg-white p-4 shadow-sm">
          {explorationHistory.length === 0 ? (
            <p className="text-sm text-muted-ink">{t("myInfo.historyEmpty")}</p>
          ) : (
            explorationHistory.map((item) => (
              <div key={item.id} className="rounded-2xl bg-canvas p-3 text-sm">
                <p className="font-semibold text-primary-ink">{item.label}</p>
                <p className="text-xs text-muted-ink">
                  {item.kind} · {new Date(item.at).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      ) : null}

      {tab === "calendar" ? (
        <div className="space-y-3 rounded-3xl bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-primary-ink">{monthLabel}</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["d1", "myInfo.alarmD1"],
                ["h1", "myInfo.alarmH1"],
                ["m10", "myInfo.alarmM10"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-xs font-semibold ${
                  alarmPrefs[key]
                    ? "bg-pop-coral text-white"
                    : "bg-canvas text-primary-ink"
                }`}
                onClick={() => setAlarmPrefs({ [key]: !alarmPrefs[key] })}
              >
                <Bell size={12} />
                {t(label)}
              </button>
            ))}
          </div>
          {passportEntries.length === 0 ? (
            <p className="text-sm text-muted-ink">{t("passport.empty")}</p>
          ) : (
            passportEntries.map((entry) => (
              <div key={entry.dropId} className="rounded-2xl bg-canvas p-3 text-sm">
                <p className="font-semibold">
                  {lang === "ja"
                    ? entry.titleJa
                    : lang === "ko"
                      ? entry.titleKo
                      : entry.titleEn}
                </p>
                <p className="text-xs text-muted-ink">
                  {entry.releaseAt
                    ? new Date(entry.releaseAt).toLocaleString()
                    : entry.tornAt}
                </p>
              </div>
            ))
          )}
        </div>
      ) : null}
    </section>
  );
}
