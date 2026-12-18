"use client";

import { useCallback } from "react";
import {
  DEFAULT_CARD_ORDER,
  sanitizeCardOrder,
  type WalletCardId,
} from "@/lib/lobby/walletCards";
import { useAppStore } from "@/store/useAppStore";

export function useCardOrder() {
  const rawOrder = useAppStore((s) => s.cardOrder);
  const setCardOrder = useAppStore((s) => s.setCardOrder);
  const bumpReorder = useAppStore((s) => s.bumpReorder);
  const cardOrder = sanitizeCardOrder(rawOrder);

  const reorder = useCallback(
    (next: WalletCardId[]) => {
      const prev = sanitizeCardOrder(useAppStore.getState().cardOrder);
      const sanitized = sanitizeCardOrder(next);
      const changed =
        sanitized.length === prev.length &&
        sanitized.some((id, index) => id !== prev[index]);
      setCardOrder(sanitized);
      if (changed) bumpReorder();
    },
    [bumpReorder, setCardOrder],
  );

  const resetOrder = useCallback(() => {
    setCardOrder([...DEFAULT_CARD_ORDER]);
  }, [setCardOrder]);

  return { cardOrder, reorder, resetOrder };
}
