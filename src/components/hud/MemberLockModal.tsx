"use client";

import { useI18n } from "@/hooks/useI18n";
import { useAppStore } from "@/store/useAppStore";

export function MemberLockModal() {
  const { t } = useI18n();
  const open = useAppStore((s) => s.memberLockOpen);
  const setMemberLockOpen = useAppStore((s) => s.setMemberLockOpen);
  const setScreen = useAppStore((s) => s.setScreen);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-bold text-primary-ink">{t("auth.memberOnlyTitle")}</h2>
        <p className="mt-2 text-sm text-muted-ink">{t("auth.memberOnlyBody")}</p>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            className="min-h-11 flex-1 rounded-full bg-canvas text-sm font-semibold"
            onClick={() => setMemberLockOpen(false)}
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            className="min-h-11 flex-1 rounded-full bg-pop-coral text-sm font-semibold text-white"
            onClick={() => {
              setMemberLockOpen(false);
              setScreen("signup");
            }}
          >
            {t("auth.goSignup")}
          </button>
        </div>
      </div>
    </div>
  );
}
