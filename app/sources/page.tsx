"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useMemo, useState } from "react";
import { routes } from "@/lib/routes";
import { postCrawlSync } from "@/lib/client/crawlSyncApi";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { useSources } from "@/components/providers/SourcesDataProvider";
import { countJobsForSourceId, isActivePipeline } from "@/lib/local/jobQueries";
import { parseKeywordInput } from "@/lib/crawler/keywordMatch";
import type { KeywordMatchMode, SourceKind } from "@/lib/local/sourceTypes";
import { SOURCE_KIND_OPTIONS } from "@/lib/local/sourceTypes";
import { sourcesActivitiesMock, type SourceSummaryKpi } from "@/lib/mock/sources";
import { toastMessages } from "@/lib/copy/toastMessages";
import { HydrationLoading } from "@/components/ui/HydrationLoading";
import { Toast } from "@/components/ui/Toast";
import { StatePanel } from "@/components/ui/StatePanel";

/** 设计还原：design/stitch-export/stitch_ai_applypilot/岗位发现与来源管理/code.html — 侧栏高亮文案为「情报看板」 */
function SourcesPageContent() {
  const searchParams = useSearchParams();
  const demoEmpty = searchParams.get("state") === "empty";
  const syncFailDemo = searchParams.get("sync") === "fail";
  const { jobs, hydrated, setJobsFromSync } = useJobs();
  const { sources, addSource, updateSource, removeSource, recordMockSync } = useSources();

  const summaryKpis = useMemo((): SourceSummaryKpi[] => {
    const active = jobs.filter(isActivePipeline);
    const toApply = active.filter((j) => j.phase === "toApply").length;
    const linked = active.filter((j) => j.sourceId).length;
    return [
      {
        id: "s1",
        labelShort: "岗位池",
        value: String(active.length),
        description: "进行中岗位（未归档、未删除）",
        icon: "work",
        iconBgClass: "bg-blue-50",
        iconTextClass: "text-blue-600",
      },
      {
        id: "s2",
        labelShort: "来源配置",
        value: String(sources.length),
        description: "已保存的来源条目",
        icon: "source",
        iconBgClass: "bg-emerald-50",
        iconTextClass: "text-emerald-600",
      },
      {
        id: "s3",
        labelShort: "待投递",
        value: String(toApply),
        description: "当前处于待投递阶段",
        icon: "send",
        iconBgClass: "bg-amber-50",
        iconTextClass: "text-amber-600",
      },
      {
        id: "s4",
        labelShort: "关联",
        value: String(linked),
        description: "已绑定来源 ID 的岗位",
        icon: "bookmark",
        iconBgClass: "bg-indigo-50",
        iconTextClass: "text-indigo-600",
      },
    ];
  }, [jobs, sources.length]);

  const hotJobs = useMemo(() => {
    return [...jobs]
      .filter(isActivePipeline)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  }, [jobs]);

  /** 所有来源中最近一次结束同步的时间，用于「每日更新」提示 */
  const lastGlobalSyncLabel = useMemo(() => {
    const ts = sources
      .map((s) => s.lastSyncFinishedAt || s.lastSyncAt)
      .filter((x): x is string => Boolean(x))
      .sort();
    if (ts.length === 0) return null;
    return new Date(ts[ts.length - 1]!).toLocaleString("zh-CN");
  }, [sources]);

  const [toast, setToast] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<SourceKind>("other");
  const [newBaseUrl, setNewBaseUrl] = useState("");
  const [newKeywordQuery, setNewKeywordQuery] = useState("");
  const [newKeywordMode, setNewKeywordMode] = useState<KeywordMatchMode>("all");

  const execSync = useCallback(
    async (sourceIds: string[]) => {
      if (syncing || demoEmpty) return;
      if (syncFailDemo) {
        setSyncing(true);
        setSyncError(false);
        setToast(null);
        window.setTimeout(() => {
          setSyncing(false);
          const enabled = sources.filter((s) => s.enabled);
          setSyncError(true);
          enabled.forEach((s) => recordMockSync(s.id, false));
          setToast(toastMessages.sourceSyncFail);
        }, 900);
        return;
      }

      const targets = sourceIds.filter((id) => sources.find((x) => x.id === id)?.enabled);
      if (targets.length === 0) {
        setToast("请先启用要同步的来源");
        return;
      }

      setSyncing(true);
      setSyncError(false);
      setToast(null);
      const t0 = new Date().toISOString();
      for (const id of targets) {
        updateSource(id, { syncRunning: true, lastSyncStartedAt: t0 });
      }
      try {
        const res = await postCrawlSync({ jobs, sources, syncSourceIds: targets });
        if (!res.ok) {
          setSyncError(true);
          setToast(res.error ?? toastMessages.sourceSyncRealFail);
          return;
        }
        setJobsFromSync(res.jobs);
        let anyFail = false;
        for (const u of res.sourceUpdates) {
          updateSource(u.sourceId, { ...u.patch, syncRunning: false });
          if (u.patch.lastSyncStatus === "fail") anyFail = true;
        }
        if (res.sourceUpdates.length === 0) {
          setToast(toastMessages.sourceSyncNoTargets);
          setSyncError(false);
          return;
        }
        const errSum = res.sourceUpdates.reduce((a, u) => a + (u.result?.errors ?? 0), 0);
        if (anyFail) {
          setSyncError(true);
          setToast(toastMessages.sourceSyncRealFail);
        } else if (errSum > 0) {
          setSyncError(false);
          setToast(toastMessages.sourceSyncPartial(errSum));
        } else {
          setSyncError(false);
          setToast(toastMessages.sourceSyncDone);
        }
      } catch (e) {
        setSyncError(true);
        setToast(e instanceof Error ? e.message : toastMessages.sourceSyncRealFail);
      } finally {
        setSyncing(false);
        for (const id of targets) {
          updateSource(id, { syncRunning: false });
        }
      }
    },
    [syncing, demoEmpty, syncFailDemo, sources, jobs, setJobsFromSync, updateSource, recordMockSync],
  );

  const runSync = useCallback(() => {
    void execSync(sources.filter((s) => s.enabled).map((s) => s.id));
  }, [sources, execSync]);

  function SummaryKpiCard(kpi: SourceSummaryKpi) {
    if (kpi.id === "s4") {
      return (
        <div
          key={kpi.id}
          className="group flex flex-col justify-between rounded-3xl border border-slate-100 bg-surface-container-lowest p-6 shadow-sm transition-all hover:border-primary/20"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.iconBgClass} ${kpi.iconTextClass}`}>
              <span className="material-symbols-outlined">{kpi.icon}</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{kpi.labelShort}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="status-pulse h-3 w-3 rounded-full bg-emerald-500" />
              <p className="text-2xl font-black tracking-tight text-slate-900">{kpi.value}</p>
            </div>
            <p className="mt-1 text-sm text-on-surface-variant">{kpi.description}</p>
          </div>
        </div>
      );
    }
    return (
      <div
        key={kpi.id}
        className="group flex flex-col justify-between rounded-3xl border border-slate-100 bg-surface-container-lowest p-6 shadow-sm transition-all hover:border-primary/20"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.iconBgClass} ${kpi.iconTextClass}`}>
            <span className="material-symbols-outlined">{kpi.icon}</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{kpi.labelShort}</span>
        </div>
        <div>
          <p className="text-2xl font-black tracking-tight text-slate-900">{kpi.value}</p>
          <p className="mt-1 text-sm text-on-surface-variant">{kpi.description}</p>
        </div>
      </div>
    );
  }

  if (!hydrated) {
    return <HydrationLoading />;
  }

  return (
    <div className="flex min-h-screen bg-background font-body text-on-background selection:bg-primary-fixed selection:text-on-primary-fixed">
      <aside className="sticky top-0 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200/50 bg-slate-50 p-4 lg:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              rocket_launch
            </span>
          </div>
          <div>
            <h1 className="text-lg font-black leading-none text-slate-900">ApplyPilot</h1>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-slate-500">智能求职助手</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          <Link
            href={routes.dashboard}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">dashboard</span>
            仪表盘
          </Link>
          <Link
            href={routes.jobs}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">work</span>
            岗位列表
          </Link>
          <Link
            href={routes.tracking}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">ads_click</span>
            申请追踪
          </Link>
          <Link
            href={routes.analytics}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition-all duration-200 hover:translate-x-1 hover:bg-slate-200/50"
          >
            <span className="material-symbols-outlined">bar_chart</span>
            数据统计
          </Link>
          <Link
            href={routes.sources}
            className="flex items-center gap-3 rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-blue-600 shadow-sm ring-2 ring-blue-100 transition-all duration-200"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              source
            </span>
            情报看板
          </Link>
        </nav>
        <div className="mt-auto border-t border-slate-200/50 pt-4">
          <Link
            href={routes.jobsNew}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 px-4 text-sm font-semibold text-white shadow-md shadow-primary/10 transition-all hover:shadow-lg hover:shadow-primary/20 active:scale-95"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            添加岗位
          </Link>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-200/50 bg-white/80 px-8 shadow-sm shadow-blue-900/5 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-xl font-bold tracking-tighter text-slate-900">岗位情报中心</h2>
            <span className="h-4 w-[1px] bg-slate-200" />
            <p className="text-xs font-medium text-on-surface-variant">Discovery &amp; Intelligence</p>
            <button
              type="button"
              disabled={syncing || demoEmpty}
              onClick={runSync}
              className="ml-2 flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-bold text-primary transition-all hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-sm ${syncing ? "animate-spin" : ""}`}>sync</span>
              {syncing ? "同步中…" : "立即同步"}
            </button>
            {!demoEmpty ? (
              <div className="ml-1 flex min-w-0 max-w-[min(100%,280px)] flex-col gap-0.5 sm:ml-2">
                <span className="text-[10px] leading-snug text-slate-500">
                  建议每日点击一次，从已启用的 Greenhouse 来源拉取最新职位
                </span>
                <span className="text-[10px] text-slate-400">
                  {lastGlobalSyncLabel ? `最近同步：${lastGlobalSyncLabel}` : "尚未成功同步"}
                </span>
              </div>
            ) : null}
            {syncFailDemo ? (
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600">演示：?sync=fail</span>
            ) : null}
          </div>
          <div className="flex items-center gap-6">
            <div className="group relative hidden md:block">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
              <input
                className="w-48 rounded-full border-none bg-surface-container-low py-1.5 pl-10 pr-4 text-xs transition-all focus:w-64 focus:ring-2 focus:ring-primary/20"
                placeholder="搜索情报源..."
                readOnly
                title="TODO: 静态占位"
              />
            </div>
            <div className="flex items-center gap-3">
              <button type="button" className="relative rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-50">
                <span className="material-symbols-outlined">notifications</span>
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full border-2 border-white bg-error" />
              </button>
              <img
                alt="User Avatar"
                className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAPOXqSeU7cntXFzPug4IIsKA--hAkE1Cql6f7y_mysnkeM0gRVKU_xZvzV0Zn-TItZadO3iG5YS-PJrP77BHrm4iRwHeExuvkPwNEnN2I7UhXCmuSvKHH9TypKUSLbmAX1CG1Pu_vfGr_RWWM96kBLyc1zFhLK29e-EN2NWxyoudRzzSYnJWRrd-hsq163xSol4UHdP-LUGgjwFKPuB0oMc3gIdNK3DY1bWnVxJ5w-kI7VWHEjsJs8XyONo63yk4CN6ZoqgKhXijF6"
              />
            </div>
          </div>
        </header>
        <div className="mx-auto w-full max-w-7xl space-y-8 p-8">
          {syncError ? (
            <StatePanel
              tone="error"
              title="同步未完全成功"
              description="请检查 Greenhouse 主页 URL（boards.greenhouse.io/…）是否正确；演示失败可移除地址栏 ?sync=fail。"
              primaryAction={
                <button
                  type="button"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20"
                  onClick={runSync}
                >
                  重试同步
                </button>
              }
            />
          ) : null}
          {demoEmpty ? (
            <StatePanel
              tone="empty"
              title="尚未接入情报来源"
              description="添加来源后即可开始抓取与去重。演示：去掉 ?state=empty 查看完整数据。"
              primaryAction={
                <button
                  type="button"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20"
                  onClick={() => setToast(toastMessages.sourceAddHint)}
                >
                  新增情报源
                </button>
              }
              secondaryAction={
                <Link href={routes.jobs} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600 hover:bg-slate-50">
                  去岗位列表
                </Link>
              }
            />
          ) : (
            <>
              <section className="grid grid-cols-1 gap-6 md:grid-cols-4">{summaryKpis.map((k) => SummaryKpiCard(k))}</section>
              <section className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900">情报同步源</h3>
                    <p className="text-sm text-slate-500">监控并从以下渠道获取高价值岗位情报</p>
                  </div>
                  <form
                    className="flex flex-col gap-2 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 sm:flex-row sm:flex-wrap sm:items-end"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newName.trim()) {
                        setToast("请填写来源名称");
                        return;
                      }
                      const kws = parseKeywordInput(newKeywordQuery);
                      addSource({
                        name: newName.trim(),
                        kind: newKind,
                        baseUrl: newBaseUrl.trim() || undefined,
                        searchKeywords: kws.length ? kws : undefined,
                        keywordMatchMode: newKeywordMode,
                      });
                      setNewName("");
                      setNewBaseUrl("");
                      setNewKeywordQuery("");
                      setNewKeywordMode("all");
                      setToast(toastMessages.sourceAdded);
                      window.setTimeout(() => setToast(null), 1600);
                    }}
                  >
                    <label className="flex min-w-[140px] flex-1 flex-col text-[10px] font-bold uppercase text-slate-500">
                      名称
                      <input
                        className="mt-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="如：某司 Greenhouse"
                      />
                    </label>
                    <label className="flex min-w-[120px] flex-col text-[10px] font-bold uppercase text-slate-500">
                      类型
                      <select
                        className="mt-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                        value={newKind}
                        onChange={(e) => setNewKind(e.target.value as SourceKind)}
                      >
                        {SOURCE_KIND_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex min-w-[180px] flex-1 flex-col text-[10px] font-bold uppercase text-slate-500">
                      主页 URL（可选）
                      <input
                        className="mt-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                        value={newBaseUrl}
                        onChange={(e) => setNewBaseUrl(e.target.value)}
                        placeholder="https://..."
                      />
                    </label>
                    <label className="flex min-w-[200px] flex-1 flex-col text-[10px] font-bold uppercase text-slate-500">
                      定向关键字（可选）
                      <input
                        className="mt-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                        value={newKeywordQuery}
                        onChange={(e) => setNewKeywordQuery(e.target.value)}
                        placeholder="如：backend, 远程（逗号/空格分隔）"
                      />
                    </label>
                    <label className="flex min-w-[120px] flex-col text-[10px] font-bold uppercase text-slate-500">
                      匹配
                      <select
                        className="mt-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                        value={newKeywordMode}
                        onChange={(e) => setNewKeywordMode(e.target.value as KeywordMatchMode)}
                        title="全部命中或任一命中"
                      >
                        <option value="all">全部词命中</option>
                        <option value="any">任一命中</option>
                      </select>
                    </label>
                    <button type="submit" className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white shadow-sm hover:opacity-90">
                      新增来源
                    </button>
                  </form>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {sources.map((s) => {
                    const jobN = countJobsForSourceId(jobs, s.id);
                    const statusLabel =
                      s.lastSyncStatus === "ok"
                        ? "上次成功"
                        : s.lastSyncStatus === "fail"
                          ? "上次失败"
                          : "未同步";
                    return (
                      <div
                        key={s.id}
                        className="group relative overflow-hidden rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="mb-4 flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-lg font-bold text-slate-900">{s.name}</h4>
                            <p className="mt-1 text-[10px] font-bold uppercase text-slate-500">
                              {SOURCE_KIND_OPTIONS.find((k) => k.value === s.kind)?.label ?? s.kind}
                            </p>
                            <div className="mt-2 flex items-center gap-2">
                              <span className="text-xs text-slate-500">启用</span>
                              <button
                                type="button"
                                title="切换启用"
                                className={`relative h-6 w-11 rounded-full transition-colors ${s.enabled ? "bg-primary" : "bg-slate-200"}`}
                                onClick={() => updateSource(s.id, { enabled: !s.enabled })}
                              >
                                <span
                                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${s.enabled ? "translate-x-5" : ""}`}
                                />
                              </button>
                            </div>
                          </div>
                          <div className="text-right text-[10px] text-slate-500">
                            <p className="font-bold text-slate-900">{jobN} 个关联岗位</p>
                            <p className="mt-1">{statusLabel}</p>
                            <p className="mt-0.5">{s.lastSyncAt ? new Date(s.lastSyncAt).toLocaleString("zh-CN") : "—"}</p>
                            {s.lastRunAdded != null && s.lastSyncStatus !== "never" ? (
                              <p className="mt-1 max-w-[200px] text-[9px] leading-relaxed text-slate-400">
                                上次 run：+{s.lastRunAdded} 新增 · {s.lastRunUpdated ?? 0} 更新 · 跳过 {s.lastRunSkipped ?? 0}
                                {(s.lastRunErrors ?? 0) > 0 ? ` · 异常 ${s.lastRunErrors}` : ""}
                                {(s.lastRunFilteredOut ?? 0) > 0 ? ` · 关键字过滤 ${s.lastRunFilteredOut}` : ""}
                              </p>
                            ) : null}
                            {s.lastSyncError && (s.lastSyncStatus === "fail" || (s.lastRunErrors ?? 0) > 0) ? (
                              <p className="mt-1 max-w-[220px] text-[9px] leading-snug text-red-600 line-clamp-3" title={s.lastSyncError}>
                                {s.lastSyncError}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        {s.baseUrl ? (
                          <p className="mb-3 truncate text-[10px] text-primary">
                            <a href={s.baseUrl} target="_blank" rel="noreferrer" className="hover:underline">
                              {s.baseUrl}
                            </a>
                          </p>
                        ) : null}
                        <div className="mb-3 space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                          <p className="text-[10px] font-bold uppercase text-slate-500">定向关键字（留空=同步全量）</p>
                          <input
                            key={`${s.id}-${(s.searchKeywords ?? []).join("|")}`}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                            defaultValue={(s.searchKeywords ?? []).join(", ")}
                            onBlur={(e) => {
                              const kws = parseKeywordInput(e.target.value);
                              updateSource(s.id, { searchKeywords: kws.length ? kws : undefined });
                            }}
                            placeholder="例：engineer, 上海"
                          />
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-500">匹配：</span>
                            <select
                              className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold"
                              value={s.keywordMatchMode ?? "all"}
                              onChange={(e) =>
                                updateSource(s.id, { keywordMatchMode: e.target.value as KeywordMatchMode })
                              }
                            >
                              <option value="all">全部词命中（AND）</option>
                              <option value="any">任一命中（OR）</option>
                            </select>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={syncing || !s.enabled}
                            className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-slate-50 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                            onClick={() => void execSync([s.id])}
                          >
                            <span className={`material-symbols-outlined text-sm ${s.syncRunning ? "animate-spin" : ""}`}>sync</span>
                            {s.syncRunning ? "同步中…" : "立即同步"}
                          </button>
                          <Link
                            href={routes.jobs}
                            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                          >
                            去岗位列表
                          </Link>
                          <button
                            type="button"
                            className="rounded-xl border border-red-100 px-3 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50"
                            onClick={() => {
                              if (jobN > 0 && !window.confirm("仍有岗位关联此来源，确定删除来源记录？")) return;
                              removeSource(s.id);
                              setToast(toastMessages.sourceRemoved);
                              window.setTimeout(() => setToast(null), 1600);
                            }}
                          >
                            删除
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm lg:col-span-2">
                  <div className="mb-8 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">近期热门抓取岗位</h3>
                      <p className="mt-1 text-xs text-slate-500">基于您的技能画像匹配的最高热度岗位</p>
                    </div>
                    <Link href={routes.jobs} className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                      全部岗位情报 <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </Link>
                  </div>
                  <div className="space-y-4">
                    {hotJobs.length === 0 ? (
                      <p className="text-sm text-slate-500">暂无岗位，请从岗位列表或导入页添加。</p>
                    ) : (
                      hotJobs.map((job) => (
                        <Link
                          key={job.id}
                          href={routes.jobDetail(job.id)}
                          className="group flex items-center gap-4 rounded-2xl border border-transparent p-4 transition-colors hover:border-slate-100 hover:bg-slate-50"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                            <span className="material-symbols-outlined">description</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex items-center gap-2">
                              <h5 className="truncate font-bold text-slate-900">{job.title}</h5>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">{job.source}</span>
                            </div>
                            <p className="flex items-center gap-2 text-xs text-slate-500">
                              <span>{job.company}</span>
                              <span className="h-1 w-1 rounded-full bg-slate-300" />
                              <span>{job.location}</span>
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-bold text-slate-900">{job.matchPercent}% 匹配</p>
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              更新 {new Date(job.updatedAt).toLocaleDateString("zh-CN")}
                            </p>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
                <div className="flex flex-col overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm">
                  <div className="mb-8 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">实时情报流</h3>
                    <div className="flex gap-1">
                      <div className="status-pulse h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </div>
                  </div>
                  <div className="flex-1 space-y-6">
                    {sourcesActivitiesMock.map((act, idx) => (
                      <div key={act.id} className="group flex items-start gap-4">
                        <div className={`mt-2 h-2 w-2 shrink-0 rounded-full ${act.dotClass}`} />
                        <div className={idx < sourcesActivitiesMock.length - 1 ? "flex-1 border-b border-slate-50 pb-4" : "flex-1"}>
                          <h5 className="text-xs font-bold text-slate-900">{act.title}</h5>
                          <p className="mt-1 line-clamp-2 text-[10px] text-slate-500">{act.body}</p>
                          <span className="mt-2 block text-[9px] font-bold tracking-tighter text-slate-400 uppercase">{act.timeLabel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="mt-6 border-t border-slate-50 pt-4 text-left text-xs font-bold text-slate-400 transition-colors hover:text-primary"
                    onClick={() => setToast(toastMessages.featureHistoryPlaceholder)}
                  >
                    查看历史日志
                  </button>
                </div>
              </section>
            </>
          )}
        </div>
        <footer className="mt-auto border-t border-slate-100 bg-slate-50 py-12">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-6 text-center">
            <div className="flex items-center gap-8 text-xs font-normal tracking-wide text-slate-400">
              <Link className="transition-colors hover:text-blue-600" href={`${routes.help}#product`}>
                关于我们
              </Link>
              <Link className="transition-colors hover:text-blue-600" href={routes.help}>
                服务条款
              </Link>
              <Link className="transition-colors hover:text-blue-600" href={`${routes.help}#privacy`}>
                隐私政策
              </Link>
              <Link className="transition-colors hover:text-blue-600" href={routes.help}>
                联系支持
              </Link>
            </div>
            <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">© 2024 ApplyPilot AI. 保留所有权利。</p>
          </div>
        </footer>
      </main>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

export default function SourcesPage() {
  return (
    <Suspense fallback={<HydrationLoading />}>
      <SourcesPageContent />
    </Suspense>
  );
}
