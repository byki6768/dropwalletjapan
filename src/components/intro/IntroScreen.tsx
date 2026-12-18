"use client";

import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { arcadeSpring, INTRO_DURATION_MS, microFeedback } from "@/lib/motion/presets";
import { useAppStore } from "@/store/useAppStore";

const VIDEO_SRC = "/intro/intro.mp4";

export function IntroScreen() {
  const { t } = useI18n();
  const { reducedMotion } = useMotionPreference();
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const setSoundEnabled = useAppStore((s) => s.setSoundEnabled);
  const setScreen = useAppStore((s) => s.setScreen);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const finishedRef = useRef(false);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setScreen("lobby");
  };

  useEffect(() => {
    const timer = window.setTimeout(finish, INTRO_DURATION_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !soundEnabled;
    if (soundEnabled) {
      void video.play().catch(() => undefined);
    }
  }, [soundEnabled]);

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-canvas"
      data-testid="intro-screen"
    >
      <div className="absolute inset-0 z-0">
        {!videoFailed ? (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={VIDEO_SRC}
            autoPlay
            muted={!soundEnabled}
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            data-testid="intro-video"
          />
        ) : (
          <motion.div
            className="flex h-full w-full flex-col items-center justify-center gap-6 bg-[radial-gradient(circle_at_30%_20%,#FFE4E6,transparent_45%),radial-gradient(circle_at_80%_10%,#CCFBF1,transparent_40%),#FAF7F2]"
            initial={reducedMotion ? false : { opacity: 0.4, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={arcadeSpring}
          >
            <motion.div
              className="relative h-40 w-64"
              animate={
                reducedMotion
                  ? undefined
                  : {
                      rotateY: [0, 12, -8, 0],
                      y: [0, -6, 0],
                    }
              }
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="absolute inset-x-8 top-6 h-24 rounded-2xl border border-white/50 shadow-lg"
                  style={{
                    transform: `translateY(${i * 10}px) rotateZ(${(i - 1) * 6}deg)`,
                    background:
                      i === 0
                        ? "linear-gradient(135deg,#FF5E6C,#FF7A2F)"
                        : i === 1
                          ? "linear-gradient(135deg,#EC4899,#8B5CF6)"
                          : "linear-gradient(135deg,#2563EB,#06B6D4)",
                  }}
                />
              ))}
            </motion.div>
            <div className="rounded-3xl bg-white/85 px-8 py-6 text-center shadow-[0_12px_28px_rgba(15,23,42,0.08)] backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-ink">
                {t("intro.fallbackTitle")}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary-ink">{t("app.name")}</p>
            </div>
          </motion.div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/30" />
      </div>

      <div className="relative z-30 flex min-h-[100dvh] flex-col justify-between p-4">
        <div className="flex justify-start">
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/90 text-primary-ink shadow-[0_10px_28px_rgba(15,23,42,0.08)] backdrop-blur"
            aria-label={soundEnabled ? t("intro.soundOn") : t("intro.soundOff")}
            data-testid="intro-sound-toggle"
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>

        <div className="flex justify-end">
          <motion.button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-primary-ink shadow-[0_10px_28px_rgba(15,23,42,0.1)]"
            data-testid="intro-skip"
            whileTap={{ scale: 0.96 }}
            transition={microFeedback}
            onClick={finish}
          >
            Skip
          </motion.button>
        </div>
      </div>
    </div>
  );
}
