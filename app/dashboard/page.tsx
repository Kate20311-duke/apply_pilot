"use client";

import Link from "next/link";
import { useMemo } from "react";
import { routes } from "@/lib/routes";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { useSources } from "@/components/providers/SourcesDataProvider";
import {
  deriveDashboardAiActions,
  deriveDashboardKpis,
  deriveDashboardTodos,
} from "@/lib/local/deriveDashboard";
import { deriveDashboardFunnel } from "@/lib/local/deriveDashboardFunnel";
import { HydrationLoading } from "@/components/ui/HydrationLoading";

/** 设计还原：design/stitch-export/stitch_ai_applypilot/总览仪表盘/code.html — 侧栏结构与其它应用页不同，勿与 5 项侧栏合并 */
export default function DashboardPage() {
  const { jobs, hydrated } = useJobs();
  const { sources, hydrated: sourcesHydrated } = useSources();
  const kpis = useMemo(() => deriveDashboardKpis(jobs), [jobs]);
  const aiActions = useMemo(() => deriveDashboardAiActions(jobs), [jobs]);
  const workflowTodos = useMemo(() => deriveDashboardTodos(jobs), [jobs]);
  const funnel = useMemo(() => deriveDashboardFunnel(jobs), [jobs]);

  const funnelFlex = useMemo(() => {
    const m = Math.max(1, funnel.wishlist, funnel.inProgress, funnel.interview, funnel.offer);
    return {
      w: Math.max(0.25, funnel.wishlist / m) * 4,
      p: Math.max(0.25, funnel.inProgress / m) * 3,
      i: Math.max(0.25, funnel.interview / m) * 2,
      o: Math.max(0.25, funnel.offer / m) * 1,
    };
  }, [funnel]);

  const funnelRates = useMemo(() => {
    const pool = funnel.wishlist + funnel.inProgress;
    const appliedSide = funnel.inProgress + funnel.interview + funnel.offer;
    const toInterview =
      appliedSide > 0 ? Math.round((funnel.interview / appliedSide) * 1000) / 10 : 0;
    const toOffer = funnel.interview > 0 ? Math.round((funnel.offer / funnel.interview) * 1000) / 10 : 0;
    const toOfferFromPool = pool > 0 ? Math.round((funnel.offer / pool) * 1000) / 10 : 0;
    return {
      applyRate: pool > 0 ? Math.round((funnel.inProgress / pool) * 1000) / 10 : 0,
      interviewRate: toInterview,
      offerRate: toOffer,
      offerFromPool: toOfferFromPool,
    };
  }, [funnel]);

  const latestSourceSync = useMemo(() => {
    return [...sources]
      .filter((s) => s.lastSyncFinishedAt)
      .sort(
        (a, b) =>
          new Date(b.lastSyncFinishedAt!).getTime() - new Date(a.lastSyncFinishedAt!).getTime(),
      )[0];
  }, [sources]);

  if (!hydrated || !sourcesHydrated) {
    return <HydrationLoading surface="dashboard" />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8f9fb] text-[#1a1c1e] antialiased selection:bg-primary/10 selection:text-primary">
      <aside className="z-50 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200/50 bg-white p-4 lg:flex">
        <div className="px-2 py-6">
          <h1 className="flex items-center gap-2 text-lg font-black tracking-tighter text-slate-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-[14px] text-white">A</span>
            ApplyPilot
          </h1>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-slate-400">智能求职 Agent</p>
        </div>
        <nav className="flex-1 space-y-1">
          <Link
            href={routes.dashboard}
            className="flex items-center gap-3 rounded-lg bg-slate-100 px-3 py-2 text-slate-900 transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span className="text-sm font-medium">概览</span>
          </Link>
          <Link
            href={routes.sources}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-500 transition-all hover:bg-slate-50"
          >
            <span className="material-symbols-outlined text-[20px]">work</span>
            <span className="text-sm font-medium">岗位发现</span>
          </Link>
          <Link
            href={routes.tracking}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-500 transition-all hover:bg-slate-50"
          >
            <span className="material-symbols-outlined text-[20px]">ads_click</span>
            <span className="text-sm font-medium">投递追踪</span>
          </Link>
          <Link
            href={routes.resume}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-500 transition-all hover:bg-slate-50"
          >
            <span className="material-symbols-outlined text-[20px]">auto_fix_high</span>
            <span className="text-sm font-medium">我的简历</span>
          </Link>
        </nav>
        <div className="mt-auto border-t border-slate-100 pt-4">
          <Link
            href={routes.jobsNew}
            className="linear-shadow flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 px-4 text-sm font-semibold text-on-primary transition-all hover:opacity-90"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            添加岗位
          </Link>
        </div>
      </aside>
      <main className="relative flex flex-1 flex-col overflow-y-auto bg-[#f8f9fb]">
        <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-slate-200/50 bg-white/80 px-8 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="text-xs font-medium text-slate-400">ApplyPilot / 概览仪表盘</div>
          </div>
          <div className="flex items-center gap-4">
            <div className="group relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                <span className="material-symbols-outlined text-[18px]">search</span>
              </span>
              <input
                className="w-48 rounded-md border-none bg-slate-100 py-1 pl-9 pr-4 text-xs transition-all focus:ring-1 focus:ring-primary/20"
                placeholder="跳转到..."
                type="text"
                readOnly
                title="TODO: 静态阶段占位"
              />
            </div>
            <button type="button" className="text-slate-400 transition-colors hover:text-slate-600">
              <span className="material-symbols-outlined text-[20px]">notifications</span>
            </button>
            <img
              alt="User"
              className="h-7 w-7 rounded-full border border-slate-200 object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCduGTagzpVKH_s5vnXOI3pRdb6DNOvDLOcwzSw5Z46nbugzUXqV3BMOahscHGlJSfBXVT4NuTaYpMl--3M1dtBdUzy9NY1txXJJ4rIU8D2ORISf2mt8wR5Hd4LC8cU8TJLA7EQI2pz7yLNzAV_KY39GJpuUZEvWUPzcuACAbvxF4XofinzofhGraHTZ6na8mPKZl4S57SPYE3IxWmolEA-7iP_J41fTiL6Uq_3f3i0-BWgn-pHVPo9vbjNxzYNvqNH_A4klago9mpl"
            />
          </div>
        </header>
        <div className="mx-auto w-full max-w-[1400px] space-y-6 p-8">
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a1c1e] to-[#2e3033] p-6 linear-shadow text-white lg:col-span-2">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <span className="material-symbols-outlined text-[120px]">auto_awesome</span>
              </div>
              <div className="relative z-10">
                <div className="mb-4 flex items-center gap-2">
                  <span className="rounded bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">今日建议动作</span>
                  <span className="text-xs text-slate-400">ApplyPilot 已为你准备好 3 项关键任务</span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {aiActions.map((a) => (
                    <Link
                      key={a.id}
                      href={a.href}
                      className="group/item block cursor-pointer rounded-xl border border-white/10 bg-white/5 p-4 transition-all hover:bg-white/10"
                      title="打开链接"
                    >
                      <div className="mb-2 flex items-start justify-between">
                        <span
                          className={`material-symbols-outlined text-[20px] ${a.id === "a2" ? "text-amber-400" : "text-primary"}`}
                        >
                          {a.icon}
                        </span>
                        <span className={`text-[10px] font-bold ${a.id === "a2" ? "text-amber-400" : "text-primary"}`}>{a.tag}</span>
                      </div>
                      <p className="mb-1 text-sm font-bold">{a.title}</p>
                      <p className="text-[11px] text-slate-400">{a.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="linear-border linear-shadow flex flex-col rounded-2xl bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold">
                  <span className="material-symbols-outlined text-[18px] text-slate-400">checklist</span>
                  Workflow 待办
                </h3>
                <span className="text-[10px] font-bold text-slate-400">
                  {workflowTodos.done} / {workflowTodos.total} 已完成
                </span>
              </div>
              <div className="flex-1 space-y-3">
                {workflowTodos.items.map((t) => (
                  <div
                    key={t.id}
                    className={`group flex items-center gap-3 rounded-lg p-2 transition-colors ${t.done ? "opacity-50" : "cursor-pointer hover:bg-slate-50"}`}
                    title={t.done ? "已完成（静态占位）" : "TODO: 第二阶段可接本地状态切换"}
                  >
                    {t.done ? (
                      <div className="flex h-5 w-5 items-center justify-center rounded bg-primary">
                        <span className="material-symbols-outlined text-[14px] text-white">check</span>
                      </div>
                    ) : (
                      <div className="flex h-5 w-5 items-center justify-center rounded border-2 border-slate-200 transition-colors group-hover:border-primary" />
                    )}
                    <span className={`text-xs text-slate-600 ${t.done ? "line-through" : ""}`}>{t.label}</span>
                  </div>
                ))}
              </div>
              <button type="button" className="mt-4 text-left text-[11px] font-bold text-primary hover:underline">
                + 添加新待办
              </button>
            </div>
          </section>
          <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {kpis.map((k) => {
              const toneClass =
                k.trendTone === "highlight"
                  ? "border-primary/20 bg-primary/5"
                  : "border-slate-100 bg-white";

              const trendClass =
                k.trendTone === "up"
                  ? "text-green-500"
                  : k.trendTone === "warn"
                    ? "text-amber-500"
                    : k.trendTone === "highlight"
                      ? "text-primary"
                      : "text-slate-400";

              return (
                <div
                  key={k.id}
                  className={`linear-shadow rounded-xl border p-4 transition-all hover:translate-y-[-2px] ${toneClass}`}
                >
                  <p
                    className={`mb-1 text-[10px] font-bold uppercase tracking-wider ${
                      k.trendTone === "highlight" ? "text-primary" : "text-slate-400"
                    }`}
                  >
                    {k.label}
                  </p>
                  <div className="flex items-end justify-between">
                    <p className="text-xl font-black leading-none text-slate-900">{k.value}</p>
                    <span className={`flex items-center text-[10px] font-bold ${trendClass}`}>
                      {k.trendIcon ? (
                        <span className="material-symbols-outlined text-[12px]">{k.trendIcon}</span>
                      ) : null}
                      {k.trend}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="linear-border linear-shadow rounded-2xl bg-white p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <span className="material-symbols-outlined text-[18px] text-primary">insights</span>
                    申请趋势及 AI 洞察
                  </h3>
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                    <button type="button" className="rounded px-3 py-1 text-[10px] font-bold bg-white shadow-sm">
                      周
                    </button>
                    <button type="button" className="rounded px-3 py-1 text-[10px] font-bold text-slate-500">
                      月
                    </button>
                  </div>
                </div>
                <div className="relative mb-4 flex h-48 items-end justify-between border-b border-slate-50 px-8">
                  <div className="group flex w-16 flex-col items-center gap-2">
                    <div className="h-24 w-8 rounded-t-lg bg-slate-100 transition-all group-hover:bg-slate-200" />
                    <span className="text-[10px] font-medium text-slate-400">W1</span>
                  </div>
                  <div className="group relative flex w-16 flex-col items-center gap-2">
                    <div className="h-32 w-8 rounded-t-lg bg-slate-100 transition-all group-hover:bg-slate-200" />
                    <span className="text-[10px] font-medium text-slate-400">W2</span>
                    <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-2 py-1 text-[9px] whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
                      简历大改版，转化率提升
                    </div>
                  </div>
                  <div className="group relative flex w-16 flex-col items-center gap-2">
                    <div className="h-28 w-8 rounded-t-lg bg-slate-100 transition-all group-hover:bg-slate-200" />
                    <span className="text-[10px] font-medium text-slate-400">W3</span>
                  </div>
                  <div className="group relative flex w-16 flex-col items-center gap-2">
                    <div className="h-40 w-8 rounded-t-lg border-t-2 border-primary bg-primary/20 transition-all group-hover:bg-primary/30" />
                    <span className="text-[10px] font-bold text-primary">本周</span>
                    <div className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 animate-ping rounded-full bg-primary opacity-20" />
                    <div className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-primary" />
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                  <span className="material-symbols-outlined text-[18px] text-primary">auto_awesome</span>
                  <p className="text-[11px] leading-relaxed text-slate-600">
                    <span className="font-bold text-slate-900">AI 洞察：</span>
                    本周活跃度达到历史新高。数据表明周二和周四下午 2:00 投递的响应率比其他时段高出{" "}
                    <span className="font-bold text-primary">24%</span>。建议保持投递节奏。
                  </p>
                </div>
              </div>
              <div className="linear-border linear-shadow rounded-2xl bg-white p-6">
                <h3 className="mb-6 text-sm font-bold">求职转化漏斗</h3>
                <div className="mb-4 flex h-20 items-center gap-1">
                  <div
                    className="clip-funnel-1 flex h-full items-center justify-center rounded-l-lg bg-primary text-white"
                    style={{ flex: funnelFlex.w }}
                  >
                    <div className="text-center">
                      <p className="text-[9px] font-bold uppercase opacity-70">收藏</p>
                      <p className="text-lg font-black">{funnel.wishlist}</p>
                    </div>
                  </div>
                  <div
                    className="clip-funnel-2 flex h-full items-center justify-center bg-primary/80 text-white"
                    style={{ flex: funnelFlex.p }}
                  >
                    <div className="text-center">
                      <p className="text-[9px] font-bold uppercase opacity-70">投递中</p>
                      <p className="text-lg font-black">{funnel.inProgress}</p>
                    </div>
                  </div>
                  <div
                    className="clip-funnel-3 flex h-full items-center justify-center bg-primary/60 text-white"
                    style={{ flex: funnelFlex.i }}
                  >
                    <div className="text-center">
                      <p className="text-[9px] font-bold uppercase opacity-70">面试</p>
                      <p className="text-lg font-black">{funnel.interview}</p>
                    </div>
                  </div>
                  <div
                    className="flex h-full items-center justify-center rounded-r-lg bg-primary/40 text-white"
                    style={{ flex: funnelFlex.o }}
                  >
                    <div className="text-center">
                      <p className="text-[9px] font-bold uppercase opacity-70">Offer</p>
                      <p className="text-lg font-black">{funnel.offer}</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4 px-2">
                  <p className="text-center text-[9px] font-bold text-slate-400">资源库</p>
                  <p className="text-center text-[9px] font-bold text-slate-400">待投/已投占比 {funnelRates.applyRate}%</p>
                  <p className="text-center text-[9px] font-bold text-slate-400">面试转化 {funnelRates.interviewRate}%</p>
                  <p className="text-center text-[9px] font-bold text-slate-400">Offer/池 {funnelRates.offerFromPool}%</p>
                </div>
              </div>
            </div>
            <div className="space-y-6 lg:col-span-4">
              <div className="linear-border linear-shadow rounded-2xl bg-white p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <span className="material-symbols-outlined text-[18px] text-slate-400">history</span>
                    最近活动
                  </h3>
                  <button type="button" className="text-[10px] font-bold text-slate-400 transition-colors hover:text-primary">
                    查看全部
                  </button>
                </div>
                <div className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-[1px] before:bg-slate-100">
                  {latestSourceSync ? (
                    <div className="group relative pl-8">
                      <div className="absolute top-1 left-0 z-10 h-[22px] w-[22px] rounded-full border-4 border-emerald-500 bg-white" />
                      <div className="flex flex-col gap-1">
                        <p className="text-[11px] font-bold text-slate-900">情报同步 · {latestSourceSync.name}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] text-slate-400">
                            {latestSourceSync.lastSyncFinishedAt
                              ? new Date(latestSourceSync.lastSyncFinishedAt).toLocaleString("zh-CN")
                              : ""}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                              latestSourceSync.lastSyncStatus === "fail"
                                ? "border-red-100 bg-red-50 text-red-600"
                                : "border-emerald-100 bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {latestSourceSync.lastSyncStatus === "fail" ? "失败" : "成功"}
                            {latestSourceSync.lastRunAdded != null
                              ? ` · +${latestSourceSync.lastRunAdded}/~${latestSourceSync.lastRunUpdated ?? 0}`
                              : ""}
                            {(latestSourceSync.lastRunFilteredOut ?? 0) > 0
                              ? ` · 关键字过滤 ${latestSourceSync.lastRunFilteredOut}`
                              : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : null}
                  <div className="group relative pl-8">
                    <div className="absolute top-1 left-0 z-10 h-[22px] w-[22px] rounded-full border-4 border-blue-500 bg-white" />
                    <div className="flex flex-col gap-1">
                      <p className="text-[11px] font-bold text-slate-900">投递简历至 腾讯</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400">10 分钟前</span>
                        <span className="flex cursor-pointer items-center gap-1 rounded border border-blue-100 bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-600 transition-all hover:bg-blue-100">
                          待确认
                          <span className="material-symbols-outlined text-[12px]">keyboard_arrow_down</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="group relative pl-8">
                    <div className="absolute top-1 left-0 z-10 h-[22px] w-[22px] rounded-full border-4 border-amber-400 bg-white" />
                    <div className="flex flex-col gap-1">
                      <p className="text-[11px] font-bold text-slate-900">简历通过 阿里巴巴</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400">2 小时前</span>
                        <span className="flex cursor-pointer items-center gap-1 rounded border border-amber-100 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-600 transition-all hover:bg-amber-100">
                          面试中
                          <span className="material-symbols-outlined text-[12px]">keyboard_arrow_down</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="group relative pl-8">
                    <div className="absolute top-1 left-0 z-10 h-[22px] w-[22px] rounded-full border-4 border-slate-200 bg-white" />
                    <div className="flex flex-col gap-1">
                      <p className="text-[11px] font-bold text-slate-900">加入收藏库 美团</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400">昨天 18:30</span>
                        <span className="flex cursor-pointer items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 transition-all hover:bg-slate-200">
                          已收藏
                          <span className="material-symbols-outlined text-[12px]">keyboard_arrow_down</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="group relative pl-8">
                    <div className="absolute top-1 left-0 z-10 h-[22px] w-[22px] rounded-full border-4 border-red-500 bg-white" />
                    <div className="flex flex-col gap-1">
                      <p className="text-[11px] font-bold text-slate-900">投递结束 小米</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400">2 天前</span>
                        <span className="flex cursor-pointer items-center gap-1 rounded border border-red-100 bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-600 transition-all hover:bg-red-100">
                          流程关闭
                          <span className="material-symbols-outlined text-[12px]">keyboard_arrow_down</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                <div className="flex gap-3">
                  <span className="material-symbols-outlined text-[20px] text-blue-600">lightbulb</span>
                  <div>
                    <p className="mb-1 text-[11px] font-bold text-blue-900">Agent 小贴士</p>
                    <p className="text-[10px] leading-relaxed text-blue-700">
                      你投递的“产品经理”岗位通常需要 3-5 个工作日反馈。在此期间，建议尝试投递 2 个类似的运营岗位作为备选。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <footer className="mx-auto mt-8 flex w-full max-w-[1400px] flex-col items-center justify-between gap-4 border-t border-slate-100 bg-white px-8 py-8 md:flex-row">
          <p className="text-[10px] font-medium text-slate-400">© 2024 ApplyPilot AI. 智能求职引擎驱动。</p>
          <div className="flex gap-6">
            <Link className="text-[10px] font-bold text-slate-400 transition-colors hover:text-primary" href={`${routes.help}#status`}>
              状态更新
            </Link>
            <Link className="text-[10px] font-bold text-slate-400 transition-colors hover:text-primary" href={routes.help}>
              帮助中心
            </Link>
            <Link className="text-[10px] font-bold text-slate-400 transition-colors hover:text-primary" href={`${routes.help}#privacy`}>
              隐私政策
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
