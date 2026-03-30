"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { routes } from "@/lib/routes";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { jobsToTrackingCards } from "@/lib/local/jobToTrackingCard";
import { trackingColumnOrder, trackingColumnUi, type TrackingCardConfig } from "@/lib/mock/tracking";
import { toastMessages } from "@/lib/copy/toastMessages";
import { HydrationLoading } from "@/components/ui/HydrationLoading";
import { Toast } from "@/components/ui/Toast";
import { StatePanel } from "@/components/ui/StatePanel";

/** 设计还原：design/stitch-export/stitch_ai_applypilot/申请追踪/code.html */
function TrackingPageContent() {
  const searchParams = useSearchParams();
  const demoEmpty = searchParams.get("state") === "empty";
  const { jobs, hydrated } = useJobs();

  const [processed, setProcessed] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [view, setView] = useState<"board" | "list">("board");
  const [search, setSearch] = useState("");

  const baseCards = useMemo(() => {
    if (demoEmpty) return [];
    return jobsToTrackingCards(jobs);
  }, [demoEmpty, jobs]);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return baseCards;
    return baseCards.filter((c) => {
      const job = jobs.find((j) => j.id === c.jobId);
      if (!job) return false;
      return (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q)
      );
    });
  }, [baseCards, jobs, search]);

  const showGlobalEmpty = baseCards.length === 0;
  const showNoResult = !showGlobalEmpty && filteredCards.length === 0;

  function markProcessed(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setProcessed((p) => ({ ...p, [id]: true }));
    setToast(toastMessages.trackingMarkedDone);
  }

  function renderCard(c: TrackingCardConfig) {
    const job = jobs.find((j) => j.id === c.jobId);
    if (!job) return null;
    const done = processed[c.jobId];
    const matchClass =
      c.matchBadgeClass ?? "rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter text-blue-600";
    const matchText = c.matchBadge ?? `${job.matchPercent}% 匹配`;

    const inner = (
      <>
        <div className="mb-3 flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-100 bg-slate-50 p-1">
            {job.logoUrl ? (
              <img alt="" className="h-full w-full object-contain" src={job.logoUrl} />
            ) : (
              <span className="material-symbols-outlined text-lg text-slate-400">work</span>
            )}
          </div>
          <span className={matchClass}>{matchText}</span>
        </div>
        <h4 className={`mb-1 text-[15px] font-bold text-on-surface transition-colors group-hover:text-primary ${done ? "line-through opacity-60" : ""}`}>
          {job.title}
        </h4>
        <p className="mb-4 text-xs text-on-surface-variant">
          {job.company} · {job.location}
        </p>
        {c.banner ? (
          <div className={c.banner.className}>
            <p
              className={`flex items-center gap-1 text-[10px] font-bold ${c.column === "interview" ? "text-purple-700" : "text-amber-700"}`}
            >
              <span className="material-symbols-outlined text-[12px]">{c.column === "interview" ? "event" : "priority_high"}</span>
              {c.banner.text}
            </p>
          </div>
        ) : null}
        <div className="flex flex-col gap-2 border-t border-slate-50 pt-3 text-[11px] text-outline">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">calendar_today</span>
              <span>{c.deadlineLine ?? `截止: ${job.deadlineLabel}`}</span>
            </div>
          </div>
          {c.metaPill ? (
            <div className="flex items-center justify-between">
              <span className={c.metaPillClass}>{c.metaPill}</span>
              {!done ? (
                <button
                  type="button"
                  className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 transition-colors hover:bg-slate-200"
                  onClick={(e) => markProcessed(c.jobId, e)}
                >
                  标记为已处理
                </button>
              ) : (
                <span className="text-[10px] font-bold text-emerald-600">已处理</span>
              )}
            </div>
          ) : !done ? (
            <button
              type="button"
              className="self-start rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 transition-colors hover:bg-slate-200"
              onClick={(e) => markProcessed(c.jobId, e)}
            >
              标记为已处理
            </button>
          ) : (
            <span className="text-[10px] font-bold text-emerald-600">已处理</span>
          )}
        </div>
      </>
    );

    const cardClasses =
      `group block w-full cursor-grab rounded-xl bg-surface-container-lowest p-4 text-left shadow-sm transition-all active:cursor-grabbing ${c.cardClass ?? ""} ${done ? "opacity-75" : "hover:border-primary/20"}`;

    return (
      <Link key={`${c.jobId}-${c.column}`} href={routes.jobDetail(c.jobId)} className={cardClasses} title="进入岗位工作台">
        {inner}
      </Link>
    );
  }

  if (!hydrated) {
    return <HydrationLoading />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-on-background">
      <aside className="hidden h-screen w-64 shrink-0 flex-col gap-2 border-r border-slate-200/50 bg-slate-50 p-4 lg:flex dark:bg-slate-950">
        <div className="px-2 py-6">
          <h1 className="text-lg font-black tracking-tighter text-slate-900 dark:text-white">ApplyPilot</h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-widest text-slate-500">智能求职助手</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          <Link
            href={routes.dashboard}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-transform duration-200 hover:translate-x-1 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800/50"
          >
            <span className="material-symbols-outlined">dashboard</span>
            仪表盘
          </Link>
          <Link
            href={routes.jobs}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-transform duration-200 hover:translate-x-1 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800/50"
          >
            <span className="material-symbols-outlined">work</span>
            岗位列表
          </Link>
          <Link
            href={routes.tracking}
            className="flex translate-x-1 items-center gap-3 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-600 shadow-sm ring-2 ring-blue-100 transition-transform duration-200 dark:bg-slate-900 dark:text-blue-400 dark:ring-blue-900"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              ads_click
            </span>
            申请追踪
          </Link>
          <Link
            href={routes.analytics}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-transform duration-200 hover:translate-x-1 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800/50"
          >
            <span className="material-symbols-outlined">bar_chart</span>
            数据统计
          </Link>
          <Link
            href={routes.sources}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-transform duration-200 hover:translate-x-1 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800/50"
          >
            <span className="material-symbols-outlined">source</span>
            来源管理
          </Link>
        </nav>
        <div className="mt-auto border-t border-slate-200/50 pt-4">
          <Link
            href={routes.jobsNew}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 px-4 text-sm font-semibold text-on-primary shadow-lg shadow-blue-900/10 transition-all hover:opacity-90"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            添加岗位
          </Link>
        </div>
      </aside>
      <main className="relative flex min-w-0 flex-1 flex-col bg-background">
        <header className="fixed top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-200/50 bg-white/80 px-8 shadow-sm shadow-blue-900/5 backdrop-blur-md dark:border-slate-800/50 dark:bg-slate-950/80 lg:w-[calc(100%-16rem)]">
          <div className="flex items-center gap-6">
            <h2 className="text-xl font-bold tracking-tighter text-blue-700 dark:text-blue-500">申请追踪</h2>
            <div className="flex items-center gap-1 rounded-full bg-surface-container-low p-1">
              <button
                type="button"
                onClick={() => setView("board")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold shadow-sm ${view === "board" ? "bg-white text-primary" : "font-medium text-on-surface-variant hover:text-on-surface"}`}
              >
                看板视图
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className={`rounded-full px-4 py-1.5 text-xs ${view === "list" ? "bg-white font-semibold text-primary shadow-sm" : "font-medium text-on-surface-variant hover:text-on-surface"}`}
              >
                列表视图
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-lg text-outline">search</span>
              <input
                className="w-64 rounded-full border-none bg-surface-container-low py-1.5 pl-10 pr-4 text-sm transition-all focus:ring-2 focus:ring-primary/20"
                placeholder="搜索公司或岗位..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                title="本地筛选"
              />
            </div>
            <button type="button" className="rounded-full p-2 text-on-surface-variant hover:bg-slate-50">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <div className="h-8 w-8 overflow-hidden rounded-full ring-2 ring-primary-container">
              <img
                alt="User Avatar"
                className="h-full w-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDFWo27JGeSi7DgSR9aUVmlR_zWAMgbB2XNCkzsQgRRwYiIBLdNaRGXH39ZObRMI_UhoT6WriGkjh8ettogGaId9Wzgb3nMKtVmO2ZyaKooiMeJeNOY41Ke6CeFx_B97O7b4Czqmw0WVXUoI4_GF76wKVqNPmFAsM8jYKU1JpubWqNr3eIRMA0yIDnmUOxjx-4aFqTrLIfdrBwuOozPT6Z_z_vtZBNiX2vNO7ra2G1_pKNodX4VWtCoPPhR27wwUqNMHsXBScyHM3Cq"
              />
            </div>
          </div>
        </header>
        <section className="custom-scrollbar mt-16 flex-1 overflow-x-auto p-8">
          {showGlobalEmpty ? (
            <StatePanel
              tone="empty"
              title="暂无申请记录"
              description="可在岗位列表添加记录，或点击「添加岗位」手动录入。"
              primaryAction={
                <Link
                  href={routes.jobs}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20 transition-all hover:opacity-90"
                >
                  去岗位列表
                </Link>
              }
              secondaryAction={<span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">?state=empty</span>}
            />
          ) : showNoResult ? (
            <StatePanel
              tone="neutral"
              title="没有匹配的岗位"
              description="请调整搜索关键词，或清空搜索。"
              primaryAction={
                <button
                  type="button"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20 transition-all hover:opacity-90"
                  onClick={() => {
                    setSearch("");
                    setToast(toastMessages.searchCleared);
                  }}
                >
                  清空搜索
                </button>
              }
            />
          ) : view === "list" ? (
            <div className="mx-auto max-w-3xl space-y-3">
              {filteredCards.map((c) => {
                const meta = trackingColumnUi[c.column];
                return (
                  <div key={c.jobId} className="rounded-xl border border-slate-100 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <span className="mb-2 inline-flex rounded-full bg-surface-container-high px-2 py-0.5 text-[10px] font-bold text-outline">
                      {meta.title}
                    </span>
                    {renderCard(c)}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full items-start gap-6">
              {trackingColumnOrder.map((col) => {
                const cardsHere = filteredCards.filter((c) => c.column === col);
                const ui = trackingColumnUi[col];
                return (
                  <div key={col} className="kanban-column flex h-full flex-col">
                    <div className="mb-4 flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${ui.dotClass}`} />
                        <h3 className="text-sm font-bold text-on-surface">{ui.title}</h3>
                        <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-xs font-medium text-outline">{cardsHere.length}</span>
                      </div>
                      <button type="button" className="text-outline hover:text-primary">
                        <span className="material-symbols-outlined text-lg">{col === "toApply" ? "add" : col === "offer" ? "celebration" : "more_horiz"}</span>
                      </button>
                    </div>
                    <div className="custom-scrollbar flex flex-col gap-4 overflow-y-auto pb-6">
                      {cardsHere.length === 0 ? (
                        <p className="px-1 text-[11px] font-medium text-slate-400">本列暂无卡片</p>
                      ) : (
                        cardsHere.map((c) => renderCard(c))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <footer className="mt-auto border-t border-slate-100 bg-slate-50 py-4 dark:border-slate-900 dark:bg-slate-950">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-2 px-6">
            <p className="text-xs font-normal tracking-wide text-slate-400 dark:text-slate-600">© 2024 ApplyPilot AI. 保留所有权利。</p>
            <div className="flex gap-4">
              <Link className="text-xs text-slate-400 transition-colors hover:text-blue-600" href={`${routes.help}#product`}>
                关于我们
              </Link>
              <Link className="text-xs text-slate-400 transition-colors hover:text-blue-600" href={routes.help}>
                服务条款
              </Link>
              <Link className="text-xs text-slate-400 transition-colors hover:text-blue-600" href={`${routes.help}#privacy`}>
                隐私政策
              </Link>
            </div>
          </div>
        </footer>
      </main>
      <Link
        href={routes.jobsNew}
        className="group fixed bottom-8 right-8 z-[100] flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-2xl transition-transform hover:scale-105 active:scale-95"
        title="添加岗位"
      >
        <span className="material-symbols-outlined text-2xl">add</span>
        <span className="pointer-events-none absolute right-full mr-4 whitespace-nowrap rounded-lg bg-on-surface px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
          添加岗位
        </span>
      </Link>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<HydrationLoading />}>
      <TrackingPageContent />
    </Suspense>
  );
}
