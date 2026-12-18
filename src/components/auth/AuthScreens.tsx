"use client";

import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import {
  isEmailId,
  isPhoneId,
  maskLoginId,
  mockOrSupabaseGoogle,
  mockOrSupabasePasswordSignIn,
  mockOrSupabaseSignUp,
} from "@/lib/auth/mockAuth";
import { isAuthenticated } from "@/lib/session/persist";
import { useAppStore } from "@/store/useAppStore";

type Mode = "login" | "signup";

const shake = { x: [0, -8, 8, -6, 6, 0] };

function resumeHuntOrLobby() {
  const category = useAppStore.getState().selectedCategory;
  useAppStore.setState({
    screen: category ? "hunterFlip" : "lobby",
  });
}

export function AuthScreens({ mode }: { mode: Mode }) {
  const { t } = useI18n();
  const setScreen = useAppStore((s) => s.setScreen);
  const setUser = useAppStore((s) => s.setUser);
  const showToast = useAppStore((s) => s.showToast);
  const persistSession = useAppStore((s) => s.persistSession);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const triggerError = (message: string) => {
    setError(message);
    setShakeKey((value) => value + 1);
  };

  const validate = () => {
    if (!identifier.trim() || (!isEmailId(identifier) && !isPhoneId(identifier))) {
      triggerError(t("auth.errorIdentifier"));
      return false;
    }
    if (password.trim().length < 6) {
      triggerError(t("auth.errorPassword"));
      return false;
    }
    if (mode === "signup" && nickname.trim().length < 2) {
      triggerError(t("auth.errorNickname"));
      return false;
    }
    return true;
  };

  const completeMember = (userId: string) => {
    const fullId = identifier.trim();
    const nick = nickname.trim() || identifier.split("@")[0] || "Hunter";
    setUser({
      id: userId,
      authKind: "member",
      nickname: nick,
      loginIdMasked: maskLoginId(fullId),
      loginIdFull: fullId,
    });
    persistSession();
    showToast(t("auth.welcomeBack"));
    resumeHuntOrLobby();
  };

  const onSubmit = async () => {
    if (!validate()) return;
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === "login"
          ? await mockOrSupabasePasswordSignIn(identifier, password)
          : await mockOrSupabaseSignUp(identifier, password);
      completeMember(result.userId);
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    setBusy(true);
    try {
      const result = await mockOrSupabaseGoogle();
      if (result.mode === "oauth-redirect") return;
      const userId =
        "userId" in result && result.userId
          ? result.userId
          : crypto.randomUUID();
      setUser({
        id: userId,
        authKind: "member",
        nickname: "Google Hunter",
        loginIdMasked: "google***",
        loginIdFull: "google-user@example.com",
      });
      persistSession();
      showToast(t("auth.welcomeBack"));
      resumeHuntOrLobby();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="mx-auto w-full max-w-md rounded-3xl border border-black/5 bg-white p-6 shadow-[0_12px_28px_rgba(15,23,42,0.08)]"
      data-testid={`screen-${mode}`}
    >
      <div className="mb-5 flex rounded-full bg-canvas p-1">
        <button
          type="button"
          className={`min-h-11 flex-1 rounded-full text-sm font-semibold ${
            mode === "login" ? "bg-primary-ink text-white" : "text-muted-ink"
          }`}
          onClick={() => setScreen("login")}
        >
          {t("auth.login")}
        </button>
        <button
          type="button"
          className={`min-h-11 flex-1 rounded-full text-sm font-semibold ${
            mode === "signup" ? "bg-primary-ink text-white" : "text-muted-ink"
          }`}
          onClick={() => setScreen("signup")}
        >
          {t("auth.signup")}
        </button>
      </div>

      <h2 className="text-2xl font-bold text-primary-ink">
        {mode === "login" ? t("auth.login") : t("auth.signup")}
      </h2>
      <p className="mt-1 text-sm text-muted-ink">{t("auth.subtitle")}</p>

      <motion.div
        key={shakeKey}
        animate={error ? shake : undefined}
        transition={{ duration: 0.4 }}
        className="mt-5 space-y-3"
      >
        <label className="block text-sm font-medium text-primary-ink">
          {t("auth.emailOrPhone")}
          <input
            className="mt-1 min-h-11 w-full rounded-2xl border border-black/10 bg-canvas px-3 text-primary-ink outline-none focus:border-pop-coral"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="name@example.com"
            data-testid="auth-identifier"
          />
        </label>

        <label className="block text-sm font-medium text-primary-ink">
          {t("auth.password")}
          <div className="relative mt-1">
            <input
              type={showPassword ? "text" : "password"}
              className="min-h-11 w-full rounded-2xl border border-black/10 bg-canvas px-3 pr-12 text-primary-ink outline-none focus:border-pop-coral"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="auth-password"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center text-muted-ink"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={t("auth.togglePassword")}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        {mode === "signup" ? (
          <label className="block text-sm font-medium text-primary-ink">
            {t("auth.nickname")}
            <input
              className="mt-1 min-h-11 w-full rounded-2xl border border-black/10 bg-canvas px-3 text-primary-ink outline-none focus:border-pop-coral"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              data-testid="auth-nickname"
            />
          </label>
        ) : null}

        {error ? (
          <p className="text-sm text-[#DC2626]" data-testid="auth-error">
            {error}
          </p>
        ) : null}
      </motion.div>

      <button
        type="button"
        disabled={busy}
        className="mt-5 min-h-11 w-full rounded-full bg-pop-coral text-sm font-semibold text-white disabled:opacity-60"
        data-testid="auth-submit"
        onClick={() => void onSubmit()}
      >
        {mode === "login" ? t("auth.signIn") : t("auth.createAccount")}
      </button>

      <p className="my-4 text-center text-xs text-muted-ink">{t("auth.or")}</p>

      <button
        type="button"
        disabled={busy}
        className="min-h-11 w-full rounded-full border border-black/10 bg-white text-sm font-semibold text-primary-ink"
        data-testid="auth-google"
        onClick={() => void onGoogle()}
      >
        {t("auth.continueGoogle")}
      </button>

      <button
        type="button"
        className="mt-3 min-h-11 w-full text-sm font-semibold text-pop-coral"
        data-testid="auth-guest-link"
        onClick={() => setScreen("guestGate")}
      >
        {t("auth.guest")}
      </button>
    </section>
  );
}

export function GuestGateScreen() {
  const { t } = useI18n();
  const setScreen = useAppStore((s) => s.setScreen);
  const setUser = useAppStore((s) => s.setUser);
  const showToast = useAppStore((s) => s.showToast);
  const persistSession = useAppStore((s) => s.persistSession);
  const authKind = useAppStore((s) => s.user.authKind);
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (isAuthenticated(authKind)) {
      resumeHuntOrLobby();
    }
  }, [authKind]);

  const continueGuest = () => {
    if (nickname.trim().length < 2) {
      setError(t("auth.errorNickname"));
      setShakeKey((v) => v + 1);
      return;
    }
    const guestId = crypto.randomUUID();
    setUser({
      id: guestId,
      authKind: "guest",
      nickname: nickname.trim(),
      loginIdMasked: "guest***",
      loginIdFull: `guest:${guestId}`,
    });
    persistSession();
    showToast(t("auth.guestReady"));
    resumeHuntOrLobby();
  };

  if (isAuthenticated(authKind)) return null;

  return (
    <section
      className="mx-auto w-full max-w-md rounded-3xl border border-black/5 bg-white p-6 shadow-[0_12px_28px_rgba(15,23,42,0.08)]"
      data-testid="screen-guestGate"
    >
      <h2 className="text-2xl font-bold text-primary-ink">{t("auth.guest")}</h2>
      <p className="mt-2 text-sm text-muted-ink">{t("auth.guestNotice")}</p>

      <motion.div
        key={shakeKey}
        animate={error ? shake : undefined}
        transition={{ duration: 0.4 }}
        className="mt-5"
      >
        <label className="block text-sm font-medium text-primary-ink">
          {t("auth.nickname")}
          <input
            className="mt-1 min-h-11 w-full rounded-2xl border border-black/10 bg-canvas px-3 outline-none focus:border-pop-coral"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            data-testid="guest-nickname"
          />
        </label>
        {error ? (
          <p className="mt-2 text-sm text-[#DC2626]" data-testid="guest-error">
            {error}
          </p>
        ) : null}
      </motion.div>

      <button
        type="button"
        className="mt-5 min-h-11 w-full rounded-full bg-pop-coral text-sm font-semibold text-white"
        data-testid="guest-continue"
        onClick={continueGuest}
      >
        {t("common.continue")}
      </button>
      <button
        type="button"
        className="mt-2 min-h-11 w-full rounded-full bg-canvas text-sm font-semibold text-primary-ink"
        onClick={() => setScreen("login")}
      >
        {t("auth.login")}
      </button>
    </section>
  );
}
