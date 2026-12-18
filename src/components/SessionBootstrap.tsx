"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import {
  DEFAULT_CARD_ORDER,
  sanitizeCardOrder,
} from "@/lib/lobby/walletCards";

const ORDER_KEY = "dropwallet.cardOrder.v1";

export function SessionBootstrap() {
  const hydrateSession = useAppStore((s) => s.hydrateSession);
  const setCardOrder = useAppStore((s) => s.setCardOrder);
  const cardOrder = useAppStore((s) => s.cardOrder);
  const user = useAppStore((s) => s.user);
  const xp = useAppStore((s) => s.xp);
  const level = useAppStore((s) => s.level);
  const badges = useAppStore((s) => s.badges);
  const persistSession = useAppStore((s) => s.persistSession);

  useEffect(() => {
    hydrateSession();
    try {
      const raw = localStorage.getItem(ORDER_KEY);
      if (raw) setCardOrder(sanitizeCardOrder(JSON.parse(raw)));
      else setCardOrder([...DEFAULT_CARD_ORDER]);
    } catch {
      setCardOrder([...DEFAULT_CARD_ORDER]);
    }
  }, [hydrateSession, setCardOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(cardOrder));
    } catch {
      // ignore
    }
  }, [cardOrder]);

  useEffect(() => {
    if (user.authKind === "none") return;
    persistSession();
  }, [user, xp, level, badges, persistSession]);

  return null;
}
