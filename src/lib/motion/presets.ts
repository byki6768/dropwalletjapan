import type { Transition } from "framer-motion";

/** Arcade-tactile springs (Tokyo Street-Pop Metallic). */
export const arcadeSpring: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 20,
};

export const ticketSpring: Transition = {
  type: "spring",
  stiffness: 430,
  damping: 20,
};

export const foilSpring: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 18,
};

export const microFeedback: Transition = {
  duration: 0.15,
  ease: [0.22, 1, 0.36, 1],
};

export const rewardTiming = {
  minSeconds: 0.5,
  maxSeconds: 2.0,
} as const;

/** Gacha slot delay curve from master prompt. */
export const gachaDelayMs = (progress: number) => 45 + progress ** 3 * 260;

export const touchTargetMinPx = 44;

export const INTRO_DURATION_MS = 6000;
