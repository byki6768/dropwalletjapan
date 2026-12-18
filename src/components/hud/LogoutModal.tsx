"use client";

import { useI18n } from "@/hooks/useI18n";
import { useAppStore } from "@/store/useAppStore";

export function LogoutModal() {
  const { t } = useI18n();
  const open = useAppStore((s) => s.logoutOpen);
  const setLogoutOpen = useAppStore((s) => s.setLogoutOpen);
  const clearSession = useAppStore((s) => s.clearSession);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-bold text-primary-ink">{t("auth.logoutConfirm")}</h2>
        <p className="mt-2 text-sm text-muted-ink">{t("auth.logoutConfirmBody")}</p>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            className="min-h-11 flex-1 rounded-full bg-canvas text-sm font-semibold text-primary-ink"
            onClick={() => setLogoutOpen(false)}
          >
            {t("auth.returnLobby")}
          </button>
          <button
            type="button"
            className="min-h-11 flex-1 rounded-full bg-pop-coral text-sm font-semibold text-white"
            onClick={clearSession}
          >
            {t("nav.logout")}
          </button>
        </div>
      </div>
    </div>
  );
}
