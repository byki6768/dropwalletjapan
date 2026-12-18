"use client";

import type { ReactNode } from "react";

/** Default SSR-safe presentation shell (390×780 target). */
export function MobilePortraitShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-[430px] min-w-0 flex-col overflow-x-hidden px-4 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] pt-3">
      {children}
    </div>
  );
}
