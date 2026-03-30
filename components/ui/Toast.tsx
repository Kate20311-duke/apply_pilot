"use client";

import { useEffect } from "react";

export function Toast(props: { message: string | null; onDone?: () => void; durationMs?: number }) {
  const { message, onDone, durationMs = 1600 } = props;

  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => onDone?.(), durationMs);
    return () => window.clearTimeout(id);
  }, [message, onDone, durationMs]);

  if (!message) return null;

  return (
    <div className="fixed bottom-8 left-1/2 z-[300] -translate-x-1/2">
      <div className="rounded-2xl border border-white/10 bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-2xl">
        {message}
      </div>
    </div>
  );
}

