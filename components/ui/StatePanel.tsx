"use client";

import React from "react";

type Tone = "neutral" | "error" | "loading" | "empty" | "success";

export function StatePanel(props: {
  tone: Tone;
  title: string;
  description?: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}) {
  const { tone, title, description, primaryAction, secondaryAction } = props;

  const icon =
    tone === "loading"
      ? "progress_activity"
      : tone === "error"
        ? "error"
        : tone === "empty"
          ? "inbox"
          : tone === "success"
            ? "check_circle"
            : "info";

  const tint =
    tone === "error"
      ? "text-error"
      : tone === "success"
        ? "text-green-600"
        : tone === "loading"
          ? "text-primary"
          : "text-slate-500";

  const bg =
    tone === "error"
      ? "bg-red-50 border-red-100"
      : tone === "success"
        ? "bg-emerald-50 border-emerald-100"
        : tone === "loading"
          ? "bg-primary/5 border-primary/10"
          : "bg-slate-50 border-slate-100";

  return (
    <div className={`rounded-2xl border p-6 ${bg}`}>
      <div className="flex items-start gap-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ${tint}`}>
          <span className={`material-symbols-outlined ${tone === "loading" ? "animate-spin" : ""}`}>{icon}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-on-surface">{title}</p>
          {description ? <p className="mt-1 text-xs font-medium text-on-surface-variant">{description}</p> : null}
          {primaryAction || secondaryAction ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {primaryAction}
              {secondaryAction}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

