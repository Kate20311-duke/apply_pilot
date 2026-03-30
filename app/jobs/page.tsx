"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { routes } from "@/lib/routes";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { useSources } from "@/components/providers/SourcesDataProvider";
import type { ApplicationPhase } from "@/lib/local/jobTypes";
import { phaseLabel, phaseToListBucket } from "@/lib/local/jobTypes";
import { inArchivedOnly, inPrimaryInbox, inTrash } from "@/lib/local/jobQueries";
import { loadJobsListPrefs, saveJobsListPrefs, type JobsListSortId, type JobsListViewId } from "@/lib/local/jobsListPrefs";
import { type JobCategory, type JobPriority } from "@/lib/mock/jobs";
import { toastMessages } from "@/lib/copy/toastMessages";
import { stateDemoCopy } from "@/lib/copy/stateDemoCopy";
import { HydrationLoading } from "@/components/ui/HydrationLoading";
import { Toast } from "@/components/ui/Toast";
import { StatePanel } from "@/components/ui/StatePanel";

function statusPill(phase: ApplicationPhase) {
  const label = phaseLabel(phase);
  if (phase === "rejected" || phase === "withdrawn") return { label, cls: "bg-slate-200 text-slate-600" };
  if (phase === "offer") return { label, cls: "bg-emerald-100 text-emerald-700" };
  const b = phaseToListBucket(phase);
  const cls =
    b === "interview"
      ? "bg-blue-100 text-blue-700"
      : b === "applied"
        ? "bg-green-100 text-green-700"
        : b === "wishlist"
          ? "bg-slate-100 text-slate-600"
          : "bg-yellow-100 text-yellow-700";
  return { label, cls };
}

/** 设计还原：design/stitch-export/stitch_ai_applypilot/岗位列表/code.html */
function JobsPageContent() {
  const searchParams = useSearchParams();
  const demoState = searchParams.get("state"); // empty | loading | error
  const { jobs, hydrated, deleteJob, restoreJob, purgeJob, archiveJob, unarchiveJob } = useJobs();
  const { sources } = useSources();

  const [prefsReady, setPrefsReady] = useState(false);
  const [query, setQuery] = useState("");
  const [listView, setListView] = useState<JobsListViewId>("active");
  const [sort, setSort] = useState<JobsListSortId>("updatedDesc");
  const [category, setCategory] = useState<JobCategory | "all">("all");
  const [city, setCity] = useState<string | "all">("all");
  const [priority, setPriority] = useState<JobPriority | "all">("all");
  const [linkedSourceId, setLinkedSourceId] = useState<string | "all">("all");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const p = loadJobsListPrefs();
    setQuery(p.query);
    setCategory((p.category as JobCategory | "all") || "all");
    setCity((p.city as string | "all") || "all");
    setPriority((p.priority as JobPriority | "all") || "all");
    setLinkedSourceId((p.linkedSourceId as string | "all") || "all");
    setSort(p.sort);
    setListView(p.view);
    setPrefsReady(true);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated || !prefsReady) return;
    saveJobsListPrefs({
      query,
      category: String(category),
      city: String(city),
      priority: String(priority),
      linkedSourceId: String(linkedSourceId),
      sort,
      view: listView,
    });
  }, [hydrated, prefsReady, query, category, city, priority, linkedSourceId, sort, listView]);

  const [isLoading, setIsLoading] = useState<boolean>(demoState === "loading");
  const [hasError, setHasError] = useState<boolean>(demoState === "error");

  useEffect(() => {
    if (demoState === "loading") {
      setHasError(false);
      setIsLoading(true);
      const id = window.setTimeout(() => {
        setIsLoading(false);
        setToast(toastMessages.demoLoadOk);
      }, 600);
      return () => window.clearTimeout(id);
    }
    if (demoState === "error") {
      setIsLoading(false);
      setHasError(true);
      return;
    }
    setIsLoading(false);
    setHasError(false);
  }, [demoState]);

  const jobsSource = useMemo(() => {
    if (demoState === "empty") return [];
    if (listView === "trash") return jobs.filter(inTrash);
    if (listView === "archived") return jobs.filter(inArchivedOnly);
    return jobs.filter(inPrimaryInbox);
  }, [jobs, demoState, listView]);

  const filteredJobs = useMemo(() => {
    let list = jobsSource.filter((j) => {
      if (category !== "all" && j.category !== category) return false;
      if (city !== "all" && j.location !== city) return false;
      if (priority !== "all" && j.priority !== priority) return false;
      if (linkedSourceId !== "all" && j.sourceId !== linkedSourceId) return false;
      return true;
    });
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.source.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          (j.jdText && j.jdText.toLowerCase().includes(q)),
      );
    }
    const sorted = [...list].sort((a, b) => {
      if (sort === "updatedDesc") return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      if (sort === "createdDesc") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sort === "matchDesc") return b.matchPercent - a.matchPercent;
      return a.title.localeCompare(b.title, "zh-CN");
    });
    return sorted;
  }, [jobsSource, category, city, priority, linkedSourceId, query, sort]);

  const totalLabel = `${filteredJobs.length} 个岗位`;
  const hasFilters =
    category !== "all" || city !== "all" || priority !== "all" || linkedSourceId !== "all" || query.trim().length > 0;

  function clearFilters() {
    setCategory("all");
    setCity("all");
    setPriority("all");
    setLinkedSourceId("all");
    setQuery("");
    setToast(toastMessages.filtersCleared);
  }

  if (!hydrated) {
    return <HydrationLoading />;
  }

  return (
    <div className="flex min-h-screen bg-background text-on-background">
      <aside className="sticky top-0 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200/50 bg-slate-50 p-4 lg:flex">
        <div className="mb-4 flex items-center gap-3 px-2 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined">rocket_launch</span>
          </div>
          <div>
            <h1 className="text-lg font-black leading-none tracking-tight text-slate-900">ApplyPilot</h1>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-slate-500">智能求职助手</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          <Link
            href={routes.dashboard}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">dashboard</span>
            仪表盘
          </Link>
          <Link
            href={routes.jobs}
            className="flex translate-x-1 items-center gap-3 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-blue-600 shadow-sm ring-2 ring-blue-100/50 transition-all duration-200 hover:translate-x-1"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              work
            </span>
            岗位列表
          </Link>
          <Link
            href={routes.tracking}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">ads_click</span>
            申请追踪
          </Link>
          <Link
            href={routes.analytics}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">bar_chart</span>
            数据统计
          </Link>
          <Link
            href={routes.sources}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">source</span>
            来源管理
          </Link>
          <Link
            href={routes.resume}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">article</span>
            我的简历
          </Link>
        </nav>
        <div className="mt-auto flex flex-col gap-2 p-2">
          <Link
            href={routes.jobsNew}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 px-4 text-sm font-bold text-white shadow-md shadow-primary/20 transition-all hover:opacity-90 active:scale-95"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            添加岗位
          </Link>
          <Link
            href={routes.jobsImport}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50"
          >
            <span className="material-symbols-outlined text-sm">upload_file</span>
            导入岗位
          </Link>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-200/50 bg-white/80 px-8 shadow-sm shadow-blue-900/5 backdrop-blur-md">
          <div className="flex flex-1 items-center gap-4">
            <div className="group relative w-full max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400 transition-colors group-focus-within:text-primary">
                search
              </span>
              <input
                className="w-full rounded-xl border-none bg-slate-100/50 py-2 pl-10 pr-4 text-sm transition-all placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-primary/10"
                placeholder="搜索职位、公司、来源、地点..."
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                title="本地搜索，设置会记住"
              />
            </div>
            <div className="mx-2 h-6 w-px bg-slate-200" />
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 pt-1">
              <button
                type="button"
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-primary/30"
                onClick={() => {
                  setToast("TODO：更多筛选（本地原型）");
                  window.setTimeout(() => setToast(null), 1600);
                }}
              >
                <span className="material-symbols-outlined text-sm">tune</span> 筛选
              </button>
              <button
                type="button"
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === "tech" ? "bg-slate-200 text-slate-900" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                onClick={() => setCategory((v) => (v === "tech" ? "all" : "tech"))}
              >
                技术类
              </button>
              <button
                type="button"
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === "product"
                    ? "bg-slate-200 text-slate-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                onClick={() => setCategory((v) => (v === "product" ? "all" : "product"))}
              >
                产品类
              </button>
              <button
                type="button"
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  city === "深圳" ? "bg-slate-200 text-slate-900" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                onClick={() => setCity((v) => (v === "深圳" ? "all" : "深圳"))}
              >
                深圳
              </button>
            </div>
          </div>
          <div className="ml-4 flex items-center gap-6">
            <button type="button" className="relative text-slate-500 transition-colors hover:text-slate-900">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full border-2 border-white bg-error" />
            </button>
            <div className="flex items-center gap-3 border-l border-slate-100 pl-6">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold leading-none text-on-surface">王小明</p>
                <p className="mt-1 text-[10px] font-medium text-on-surface-variant">高级产品经理</p>
              </div>
              <img
                alt="User Avatar"
                className="h-10 w-10 rounded-full border-2 border-primary-container object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDtqlu1f_JN5TGxI4mgxsogb9Ktrvt5VU9ily8q93MAXrCrrK_r7t1037B44ckl4RUD7S3su_veOaiv6jDTOf2XV0DlrOs3C2EMsWQSKH6WmkYvHJNmUFTm0NHY11UyIT5nLmOgHP15l2NUecNZ4TjGaOkzmQLm5-KwH2vWOBBgU9V5jN54Iqxydmac95MK0VC2k5sAjnUT6giYJCcfUmuKxv4ksIVYzmN9Mss5Bc2GwiklrkzKqWljquG4RaniOf4axAoD3nyY9lz3"
              />
            </div>
          </div>
        </header>
        <div className="mx-auto w-full max-w-7xl space-y-8 p-8">
          <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black tracking-tight text-on-surface">岗位列表</h2>
                <span className="rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-primary bg-primary/10">
                  {totalLabel}
                </span>
              </div>
              <p className="mt-1 font-medium text-on-surface-variant">智能聚合全网优质职业机会</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                {(
                  [
                    ["active", "进行中"],
                    ["archived", "已归档"],
                    ["trash", "回收站"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setListView(id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                      listView === id ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <select
                className="rounded-xl border-slate-200 bg-white pr-8 text-xs font-bold text-on-surface shadow-sm focus:border-primary/20 focus:ring-primary/20"
                value={sort}
                onChange={(e) => setSort(e.target.value as JobsListSortId)}
                title="排序（会记住）"
              >
                <option value="updatedDesc">更新：最新</option>
                <option value="createdDesc">创建：最新</option>
                <option value="matchDesc">匹配度：高→低</option>
                <option value="titleAsc">职位名 A-Z</option>
              </select>
              <select
                className="rounded-xl border-slate-200 bg-white pr-8 text-xs font-bold text-on-surface shadow-sm focus:border-primary/20 focus:ring-primary/20"
                value={priority}
                onChange={(e) => setPriority((e.target.value as JobPriority | "all") ?? "all")}
                title="优先级筛选"
              >
                <option value="all">优先级: 全部</option>
                <option value="high">优先级: 高</option>
                <option value="medium">优先级: 中</option>
                <option value="low">优先级: 低</option>
              </select>
              <select
                className="rounded-xl border-slate-200 bg-white pr-8 text-xs font-bold text-on-surface shadow-sm focus:border-primary/20 focus:ring-primary/20"
                value={linkedSourceId}
                onChange={(e) => setLinkedSourceId((e.target.value as string | "all") || "all")}
                title="按来源筛选（本地保存）"
              >
                <option value="all">来源: 全部</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    来源: {s.name}
                  </option>
                ))}
              </select>
            </div>
          </section>
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-surface-container-lowest shadow-[0_8px_32px_rgba(20,27,43,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80">
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">主信息 (职位/公司)</th>
                    <th className="w-24 px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">优先级</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">地点</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">状态</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">截止日期</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">AI 建议动作</th>
                    <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">匹配度</th>
                    <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredJobs.map((j) => {
                    const priorityClass =
                      j.priority === "high" ? "priority-high" : j.priority === "medium" ? "priority-medium" : "priority-low";
                    const { cls: statusPillClass, label: statusLabel } = statusPill(j.phase);

                    return (
                      <tr key={j.id} className="group transition-colors duration-200 hover:bg-slate-50/50">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 p-2 shadow-sm">
                                {j.logoUrl ? <img alt={`${j.company} Logo`} className="h-full w-full object-contain" src={j.logoUrl} /> : null}
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <Link href={routes.jobDetail(j.id)} className="text-sm font-bold text-on-surface hover:underline">
                                  {j.title}
                                </Link>
                                {j.badge ? (
                                  <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">{j.badge}</span>
                                ) : null}
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-400">{j.company}</span>
                              </div>
                              <div className="mt-1 flex items-center gap-2">
                                {j.channelIconUrl ? (
                                  <img alt={j.source} className="h-3 w-3 opacity-60 grayscale" src={j.channelIconUrl} />
                                ) : (
                                  <span className="material-symbols-outlined text-[10px] text-slate-400">link</span>
                                )}
                                <span className="text-[10px] font-medium text-slate-400">{j.channelLabel}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`${priorityClass} rounded-lg px-2 py-1 text-[10px] font-black uppercase`}>
                            {j.priority === "high" ? "高优先级" : j.priority === "medium" ? "中优先级" : "低优先级"}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-sm font-semibold text-on-surface-variant">{j.location}</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${statusPillClass}`}>{statusLabel}</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className={`text-xs font-bold ${j.deadlineMeta ? "text-error" : "text-on-surface-variant"}`}>{j.deadlineLabel}</span>
                            {j.deadlineMeta ? (
                              <div className="mt-1 flex items-center gap-1">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-error" />
                                <span className="text-[10px] font-bold uppercase tracking-tighter text-error/70">{j.deadlineMeta}</span>
                              </div>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <button
                            type="button"
                            className="flex items-center gap-2 text-primary"
                            onClick={() => {
                              setToast(`已记录操作：打开 ${j.company} 的建议动作`);
                              window.setTimeout(() => setToast(null), 1600);
                            }}
                            title="本地反馈（不接 AI）"
                          >
                            <span className="material-symbols-outlined text-sm">{j.phase === "wishlist" ? "send" : "auto_awesome"}</span>
                            <span className="text-xs font-bold">{j.phase === "wishlist" ? "建议立即投递" : "查看面试面经"}</span>
                          </button>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-xs font-black text-blue-600">{j.matchPercent}%</span>
                            <div className="h-1 w-12 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full bg-blue-600" style={{ width: `${j.matchPercent}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex justify-end gap-1">
                            {listView === "active" ? (
                              <>
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-700"
                                  title="归档"
                                  onClick={() => {
                                    archiveJob(j.id);
                                    setToast(toastMessages.jobArchived);
                                    window.setTimeout(() => setToast(null), 1400);
                                  }}
                                >
                                  <span className="material-symbols-outlined text-lg">inventory_2</span>
                                </button>
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-slate-400 transition-all hover:bg-primary/5 hover:text-primary"
                                  onClick={() => {
                                    if (window.confirm(`将「${j.company} · ${j.title}」移到回收站？可在回收站恢复。`)) {
                                      deleteJob(j.id);
                                      setToast(toastMessages.jobDeleted);
                                      window.setTimeout(() => setToast(null), 1400);
                                    }
                                  }}
                                  title="删除（回收站）"
                                >
                                  <span className="material-symbols-outlined">delete</span>
                                </button>
                              </>
                            ) : null}
                            {listView === "archived" ? (
                              <>
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-slate-400 transition-all hover:bg-emerald-50 hover:text-emerald-700"
                                  title="恢复为进行中"
                                  onClick={() => {
                                    unarchiveJob(j.id);
                                    setToast(toastMessages.jobRestoredActive);
                                    window.setTimeout(() => setToast(null), 1400);
                                  }}
                                >
                                  <span className="material-symbols-outlined text-lg">undo</span>
                                </button>
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-slate-400 transition-all hover:bg-primary/5 hover:text-primary"
                                  onClick={() => {
                                    if (window.confirm(`将「${j.company} · ${j.title}」移到回收站？`)) {
                                      deleteJob(j.id);
                                      setToast(toastMessages.jobDeleted);
                                      window.setTimeout(() => setToast(null), 1400);
                                    }
                                  }}
                                  title="删除"
                                >
                                  <span className="material-symbols-outlined">delete</span>
                                </button>
                              </>
                            ) : null}
                            {listView === "trash" ? (
                              <>
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-slate-400 transition-all hover:bg-emerald-50 hover:text-emerald-700"
                                  title="恢复岗位"
                                  onClick={() => {
                                    restoreJob(j.id);
                                    setToast(toastMessages.jobRestored);
                                    window.setTimeout(() => setToast(null), 1400);
                                  }}
                                >
                                  <span className="material-symbols-outlined text-lg">restore</span>
                                </button>
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-slate-400 transition-all hover:bg-red-50 hover:text-red-600"
                                  title="永久删除"
                                  onClick={() => {
                                    if (window.confirm(`永久删除「${j.company} · ${j.title}」？无法恢复。`)) {
                                      purgeJob(j.id);
                                      setToast(toastMessages.jobPurged);
                                      window.setTimeout(() => setToast(null), 1400);
                                    }
                                  }}
                                >
                                  <span className="material-symbols-outlined">delete_forever</span>
                                </button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {isLoading || hasError || jobsSource.length === 0 || (jobsSource.length > 0 && filteredJobs.length === 0) ? (
              <div className="border-t border-slate-100 bg-white px-6 py-6">
                {isLoading ? (
                  <StatePanel
                    tone="loading"
                    title="正在加载岗位列表..."
                    description={stateDemoCopy.loadingDescription}
                    secondaryAction={
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {stateDemoCopy.loadingJobsHint}
                      </span>
                    }
                  />
                ) : hasError ? (
                  <StatePanel
                    tone="error"
                    title="加载失败"
                    description="这是本地 error 演示。你可以点击重试来回到成功态。"
                    primaryAction={
                      <button
                        type="button"
                        className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20 transition-all hover:opacity-90"
                        onClick={() => {
                          setHasError(false);
                          setIsLoading(true);
                          window.setTimeout(() => {
                            setIsLoading(false);
                            setToast(toastMessages.demoRetryOk);
                          }, 600);
                        }}
                      >
                        重试
                      </button>
                    }
                    secondaryAction={
                      <button
                        type="button"
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600 transition-all hover:bg-slate-50"
                        onClick={() => setToast("已记录：上报错误（本地占位）")}
                      >
                        上报问题
                      </button>
                    }
                  />
                ) : jobsSource.length === 0 ? (
                  <StatePanel
                    tone="empty"
                    title="还没有岗位"
                    description="请先到「情报看板」对 Greenhouse 来源点击同步，拉取真实在招职位；也可手动添加或导入。"
                    primaryAction={
                      <Link
                        href={routes.sources}
                        className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20 transition-all hover:opacity-90"
                      >
                        去情报看板同步
                      </Link>
                    }
                    secondaryAction={
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={routes.jobsNew}
                          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600 transition-all hover:bg-slate-50"
                        >
                          手动添加岗位
                        </Link>
                        <Link
                          href={routes.jobsImport}
                          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600 transition-all hover:bg-slate-50"
                        >
                          导入岗位
                        </Link>
                      </div>
                    }
                  />
                ) : (
                  <StatePanel
                    tone="neutral"
                    title="没有符合条件的结果"
                    description="请调整筛选条件后再试。"
                    primaryAction={
                      hasFilters ? (
                        <button
                          type="button"
                          className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20 transition-all hover:opacity-90"
                          onClick={clearFilters}
                        >
                          清空筛选
                        </button>
                      ) : null
                    }
                    secondaryAction={
                      <button
                        type="button"
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600 transition-all hover:bg-slate-50"
                        onClick={() => setToast("已记录：查看推荐（本地占位）")}
                      >
                        查看推荐
                      </button>
                    }
                  />
                )}
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Page 1 of 12</p>
              <div className="flex items-center gap-1">
                <button type="button" className="rounded-lg p-1 transition-colors hover:bg-slate-200">
                  <span className="material-symbols-outlined text-sm">chevron_left</span>
                </button>
                <button
                  type="button"
                  className="h-7 w-7 rounded-lg bg-primary text-[10px] font-black text-white shadow-md shadow-primary/20"
                >
                  1
                </button>
                <button type="button" className="h-7 w-7 rounded-lg text-[10px] font-bold text-slate-500 transition-colors hover:bg-slate-200">
                  2
                </button>
                <button type="button" className="h-7 w-7 rounded-lg text-[10px] font-bold text-slate-500 transition-colors hover:bg-slate-200">
                  3
                </button>
                <span className="px-1 text-[10px] font-bold text-slate-300">...</span>
                <button type="button" className="h-7 w-7 rounded-lg text-[10px] font-bold text-slate-500 transition-colors hover:bg-slate-200">
                  12
                </button>
                <button type="button" className="rounded-lg p-1 transition-colors hover:bg-slate-200">
                  <span className="material-symbols-outlined text-sm">chevron_right</span>
                </button>
              </div>
            </div>
          </section>
          <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-6 text-white shadow-xl shadow-blue-500/20 md:col-span-2">
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined">auto_awesome</span>
                    <h3 className="text-sm font-black uppercase tracking-widest">AI 智能匹配分析</h3>
                  </div>
                  <p className="max-w-md text-xl font-bold leading-relaxed">
                    基于最新简历，我们发现您与 &quot;腾讯 产品经理&quot; 的匹配度已从 88% 提升至 92%，核心原因：增加了社交类产品项目经验。
                  </p>
                </div>
                <div className="mt-8 flex gap-3">
                  <button type="button" className="rounded-xl bg-white px-6 py-2.5 text-xs font-black text-blue-700 shadow-lg shadow-black/10 transition-all hover:bg-blue-50">
                    一键优化简历
                  </button>
                  <button
                    type="button"
                    className="rounded-xl border border-white/20 bg-white/10 px-6 py-2.5 text-xs font-black text-white backdrop-blur-md transition-all hover:bg-white/20"
                  >
                    查看详细匹配报告
                  </button>
                </div>
              </div>
              <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            </div>
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">本月投递进度</h3>
                <span className="material-symbols-outlined text-primary">analytics</span>
              </div>
              <div className="flex flex-1 flex-col justify-center">
                <div className="text-4xl font-black tracking-tighter text-on-surface">
                  12 <span className="text-sm font-medium text-slate-300">/ 50</span>
                </div>
                <p className="mt-1 text-[10px] font-bold uppercase text-slate-400">当前进度: 24%</p>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-primary" style={{ width: "24%" }} />
              </div>
              <p className="text-center text-[10px] font-medium italic text-slate-400">再投递 8 个职位即可达到周活跃目标</p>
            </div>
          </section>
        </div>
        <footer className="mt-auto border-t border-slate-100 bg-white py-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-8 md:flex-row">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              © 2024 ApplyPilot AI. All Rights Reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors hover:text-primary"
                href={`${routes.help}#product`}
              >
                About
              </Link>
              <Link
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors hover:text-primary"
                href={routes.help}
              >
                Terms
              </Link>
              <Link
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors hover:text-primary"
                href={`${routes.help}#privacy`}
              >
                Privacy
              </Link>
              <Link
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors hover:text-primary"
                href={routes.help}
              >
                Support
              </Link>
            </div>
          </div>
        </footer>
      </main>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<HydrationLoading />}>
      <JobsPageContent />
    </Suspense>
  );
}
