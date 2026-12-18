"use client";

import type { ReactNode } from "react";

/**
 * Landscape shell: ~40% preview / ~60% content.
 * Falls back to a vertical stack if the viewport is too narrow.
 */
export function MobileLandscapeShell({
  preview,
  children,
}: {
  preview?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-full w-full min-w-0 flex-col gap-4 px-4 py-3 md:flex-row">
      <aside className="flex w-full min-w-0 shrink-0 flex-col overflow-hidden rounded-2xl bg-white/70 p-3 shadow-[0_10px_28px_rgba(15,23,42,0.06)] md:w-[40%]">
        {preview}
      </aside>
      <main className="min-w-0 w-full flex-1 overflow-y-auto pb-24 md:w-[60%]">
        {children}
      </main>
    </div>
  );
}
