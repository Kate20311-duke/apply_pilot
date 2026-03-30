"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { routes } from "@/lib/routes";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { buildAnalyticsFromJobs } from "@/lib/local/analyticsFromJobs";
import { analyticsRangeOptions, type AnalyticsRangeId } from "@/lib/mock/analytics";
import { toastMessages } from "@/lib/copy/toastMessages";
import { stateDemoCopy } from "@/lib/copy/stateDemoCopy";
import { HydrationLoading } from "@/components/ui/HydrationLoading";
import { Toast } from "@/components/ui/Toast";
import { StatePanel } from "@/components/ui/StatePanel";

/**
 * 设计还原：design/stitch-export/stitch_ai_applypilot/投递策略分析/code.html
 * 本页 Stitch 配置 primary=#6366f1，与全局 ApplyPilot 蓝分离，使用 Tailwind indigo 对齐该值。
 */
function AnalyticsPageContent() {
  const searchParams = useSearchParams();
  const demoState = searchParams.get("state");
  const { jobs, hydrated } = useJobs();

  const [range, setRange] = useState<AnalyticsRangeId>("30d");
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(demoState === "loading");

  useEffect(() => {
    if (demoState !== "loading") {
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = window.setTimeout(() => {
      setLoading(false);
      setToast(toastMessages.demoLoadOk);
    }, 700);
    return () => window.clearTimeout(t);
  }, [demoState]);

  const showEmpty = demoState === "empty";
  const data = useMemo(() => buildAnalyticsFromJobs(showEmpty ? [] : jobs, range), [jobs, range, showEmpty]);
  const kpiFirst = data.kpis[0];
  const kpiSecond = data.kpis[1];

  if (!hydrated) {
    return <HydrationLoading surface="analytics" />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 antialiased">
      <aside className="sticky top-0 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200 bg-white p-6 lg:flex">
        <div className="mb-10 flex flex-col px-2">
          <span className="text-xl font-bold tracking-tight text-indigo-500">ApplyPilot</span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 opacity-60">Insight Dashboard</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          <Link
            href={routes.dashboard}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-900"
          >
            <span className="material-symbols-outlined">dashboard</span>
            仪表盘
          </Link>
          <Link
            href={routes.jobs}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-900"
          >
            <span className="material-symbols-outlined">work</span>
            岗位列表
          </Link>
          <Link
            href={routes.tracking}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-900"
          >
            <span className="material-symbols-outlined">ads_click</span>
            申请追踪
          </Link>
          <Link
            href={routes.analytics}
            className="flex items-center gap-3 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-500 transition-all"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              bar_chart
            </span>
            数据统计
          </Link>
          <Link
            href={routes.sources}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-900"
          >
            <span className="material-symbols-outlined">source</span>
            来源管理
          </Link>
        </nav>
        <div className="mt-auto">
          <Link
            href={routes.jobsNew}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            开始新申请
          </Link>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-8 backdrop-blur-md">
          <div className="flex flex-1 items-center gap-4">
            <div className="relative w-full max-w-sm">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">search</span>
              <input
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-10 text-sm outline-none transition-all placeholder:text-slate-500/50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                placeholder="搜索面试或公司..."
                readOnly
                title="TODO: 静态占位"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" className="relative rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-50">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-red-500" />
            </button>
            <div className="h-8 w-8 overflow-hidden rounded-full border border-slate-200 bg-slate-200">
              <img
                alt="User Avatar"
                className="h-full w-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCkjrzXv-NIkME0tnasV9xld8XSiXRaGh47OI9uP13hpD5fSFI4iM6_3jRz3gzO6OJ-m9Cl7hmFpe-l0R2JHUZ9lZD7mjYFskSbTdqK3tmJX5rqvYYNCE5r_SagFz0mX-FzoAy0mSYg4e0rtUtx9hli2ysBrkYPCVfwo8rMpoLR6OjU999iFHllE-mcQsS7vF5JR70-kF_9dxQW5XxF8Q3GUnlCYVRoeuxYU8FPVhu-_8P87SA8MkVLZmmHkviQcuvWC1oQ0wjxi88c"
              />
            </div>
          </div>
        </header>
        <div className="mx-auto w-full max-w-7xl space-y-8 p-8">
          {loading ? (
            <StatePanel
              tone="loading"
              title="正在生成分析视图..."
              description={stateDemoCopy.loadingDescription}
              secondaryAction={
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {stateDemoCopy.loadingAnalyticsHint}
                </span>
              }
            />
          ) : showEmpty ? (
            <StatePanel
              tone="empty"
              title="暂无统计数据"
              description="接入申请与投递记录后，将在此展示转化率与渠道对比。"
              primaryAction={
                <Link
                  href={routes.tracking}
                  className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-black text-white shadow-md transition-all hover:opacity-90"
                >
                  去申请追踪
                </Link>
              }
              secondaryAction={<span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">?state=empty</span>}
            />
          ) : (
            <>
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">求职决策支持</h1>
                  <p className="mt-1 text-sm text-slate-500">基于 AI 算法的求职效能分析与策略建议</p>
                </div>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {analyticsRangeOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setRange(opt.id);
                        setToast(toastMessages.analyticsRangeChanged(opt.label));
                      }}
                      className={`rounded-md px-4 py-1.5 text-xs transition-all ${
                        range === opt.id
                          ? "bg-white font-semibold text-slate-900 shadow-sm"
                          : "font-medium text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <section className="stripe-card rounded-xl border-l-4 border-l-indigo-500 bg-indigo-50/30 p-6">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-indigo-500/10 p-2">
                    <span className="material-symbols-outlined text-indigo-500">auto_awesome</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-1 text-sm font-bold uppercase tracking-wider text-indigo-500">AI 策略洞察 · 本周建议</h3>
                    <p className="text-sm leading-relaxed text-slate-900">
                      您的 <span className="font-bold">{data.insightHtmlParts.highlightRole}</span> 简历在互联网行业的转化率提升了{" "}
                      <span className="font-bold text-green-600">{data.insightHtmlParts.goodPct}</span>
                      ，建议继续保持当前的简历修改策略。 同时检测到您在{" "}
                      <span className="font-bold">{data.insightHtmlParts.badIndustry}</span> 领域的面试转化率处于低位 (
                      {data.insightHtmlParts.badPct})，建议增加相关领域的业务知识储备或调整期望。
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-xs font-bold text-indigo-500 hover:underline"
                    onClick={() => setToast("已打开洞察详情（本地占位）")}
                  >
                    查看详情
                  </button>
                </div>
              </section>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                <div className="stripe-card rounded-xl p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{kpiFirst.label}</span>
                    <span className="material-symbols-outlined text-slate-400/40">{kpiFirst.icon}</span>
                  </div>
                  <div className="text-2xl font-bold">{kpiFirst.value}</div>
                  <div
                    className={`mt-2 flex items-center text-xs font-medium ${kpiFirst.trendUp !== false ? "text-green-600" : "text-amber-600"}`}
                  >
                    <span className="material-symbols-outlined mr-1 text-sm">
                      {kpiFirst.trendUp !== false ? "trending_up" : "trending_down"}
                    </span>
                    {kpiFirst.trend} <span className="ml-1 text-slate-500/60">vs 上期</span>
                  </div>
                </div>
                <div className="stripe-card rounded-xl p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{kpiSecond.label}</span>
                    <span className="material-symbols-outlined text-slate-400/40">{kpiSecond.icon}</span>
                  </div>
                  <div className="text-2xl font-bold">{kpiSecond.value}</div>
                  <div
                    className={`mt-2 flex items-center text-xs font-medium ${kpiSecond.trendUp !== false ? "text-green-600" : "text-amber-600"}`}
                  >
                    <span className="material-symbols-outlined mr-1 text-sm">
                      {kpiSecond.trendUp !== false ? "trending_up" : "trending_down"}
                    </span>
                    {kpiSecond.trend} <span className="ml-1 text-slate-500/60">vs 上期</span>
                  </div>
                </div>
                <div className="stripe-card rounded-xl bg-slate-900 p-6 text-white md:col-span-2">
                  <div className="mb-6 flex items-start justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">全链路转化漏斗</span>
                    <span className="rounded bg-green-500/20 px-2 py-0.5 text-[10px] font-bold text-green-400">{data.funnel.badgeLabel}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">投递 → 面试</span>
                        <span className="text-xs font-bold text-green-400">{data.funnel.appliedToInterviewPct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full bg-indigo-500" style={{ width: `${data.funnel.appliedToInterviewBarPct}%` }} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">面试 → Offer</span>
                        <span className="text-xs font-bold text-indigo-400">{data.funnel.interviewToOfferPct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full bg-indigo-500" style={{ width: `${data.funnel.interviewToOfferBarPct}%` }} />
                      </div>
                    </div>
                    <div className="flex flex-col items-center border-l border-slate-800 pl-6">
                      <span className="text-3xl font-bold">{data.funnel.offerCount}</span>
                      <span className="text-[10px] uppercase text-slate-400">Offer 已获得</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <section className="stripe-card rounded-xl p-6">
                  <div className="mb-8 flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">不同来源渠道效果对比</h2>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" /> 投递数
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-indigo-200" /> 面试数
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    {data.channels.map((row) => (
                      <div key={row.name}>
                        <div className="mb-2 flex justify-between text-xs font-bold">
                          <span>{row.name}</span>
                          <span className="text-slate-500">
                            {row.applied} 投递 / {row.interview} 面试
                          </span>
                        </div>
                        <div className="flex h-4 items-center gap-1">
                          <div className="h-full rounded-sm bg-indigo-500" style={{ width: `${row.appliedBarPct}%` }} />
                          <div className="h-full rounded-sm bg-indigo-200" style={{ width: `${row.interviewBarPct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="stripe-card rounded-xl p-6">
                  <div className="mb-8 flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">简历类型效果分析 (回复率)</h2>
                    <span className="text-[10px] font-medium text-slate-500">数据更新至今天 10:00</span>
                  </div>
                  <div className="flex h-40 items-end justify-around gap-4 border-b border-slate-200 px-4 pb-2">
                    {data.resumeBars.map((bar) => (
                      <div key={bar.label} className="group flex w-20 flex-col items-center gap-2">
                        <div className={`mb-1 text-[10px] font-bold ${bar.highlight ? "text-indigo-500" : "text-slate-500"}`}>{bar.rateLabel}</div>
                        <div
                          className={`w-full rounded-t-sm ${bar.highlight ? "bg-indigo-500" : "bg-slate-200"}`}
                          style={{ height: `${bar.heightPct}%` }}
                        />
                        <span className="text-[10px] font-bold text-slate-500">{bar.label}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
                    <span className="font-bold text-indigo-500">结论：</span> {data.resumeConclusion}
                  </p>
                </section>
              </div>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <section className="stripe-card flex flex-col overflow-hidden rounded-xl lg:col-span-2">
                  <div className="flex items-center justify-between border-b border-slate-200 p-6">
                    <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                      <span className="material-symbols-outlined text-lg text-amber-500">report_problem</span>
                      长期无反馈预警
                    </h2>
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600">{data.alertBadgeCount}</span>
                  </div>
                  <div className="flex-1 overflow-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
                          <th className="px-6 py-3">公司岗位</th>
                          <th className="px-6 py-3">投递渠道</th>
                          <th className="px-6 py-3">无反馈时间</th>
                          <th className="px-6 py-3 text-right">操作建议</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {data.alerts.map((row) => (
                          <tr key={row.id} className="transition-colors hover:bg-slate-50">
                            <td className="px-6 py-4">
                              <div className="font-semibold">{row.companyJob}</div>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-500">{row.channel}</td>
                            <td className="px-6 py-4 text-xs">{row.silentDays}</td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                className="text-xs font-bold text-indigo-500 hover:underline"
                                onClick={() => setToast(`已执行：${row.actionLabel}（本地演示）`)}
                              >
                                {row.actionLabel}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
                <section className="stripe-card flex flex-col rounded-xl p-6">
                  <h2 className="mb-8 text-sm font-bold uppercase tracking-wider text-slate-900">岗位状态分布</h2>
                  <div className="flex flex-1 flex-col items-center justify-center gap-6">
                    <div className="relative h-32 w-32">
                      <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                        <circle className="text-slate-100" cx="50" cy="50" fill="transparent" r="40" stroke="currentColor" strokeWidth="8" />
                        <circle
                          className="text-indigo-500"
                          cx="50"
                          cy="50"
                          fill="transparent"
                          r="40"
                          stroke="currentColor"
                          strokeDasharray="251.2"
                          strokeDashoffset={data.pie.dashOffset}
                          strokeLinecap="round"
                          strokeWidth="8"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-bold">{data.pie.total}</span>
                        <span className="text-[8px] font-bold uppercase text-slate-500">Total</span>
                      </div>
                    </div>
                    <div className="w-full space-y-3">
                      {data.pie.slices.map((s) => (
                        <div
                          key={s.label}
                          className={`flex items-center justify-between text-xs ${s.color === "slate-200" ? "text-slate-500/50" : ""}`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                s.color === "indigo-500" ? "bg-indigo-500" : s.color === "indigo-200" ? "bg-indigo-200" : "bg-slate-200"
                              }`}
                            />
                            <span className="text-slate-500">{s.label}</span>
                          </div>
                          <span className="font-bold">
                            {s.count} ({s.pct}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
        <footer className="mt-auto w-full border-t border-slate-200 bg-white py-10">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 text-center">
            <div className="flex gap-8">
              <Link className="text-xs font-medium text-slate-500 transition-colors hover:text-indigo-500" href={`${routes.help}#product`}>
                关于我们
              </Link>
              <Link className="text-xs font-medium text-slate-500 transition-colors hover:text-indigo-500" href={routes.help}>
                服务条款
              </Link>
              <Link className="text-xs font-medium text-slate-500 transition-colors hover:text-indigo-500" href={routes.help}>
                联系支持
              </Link>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              © 2024 ApplyPilot AI Insight System. All rights reserved.
            </p>
          </div>
        </footer>
      </main>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<HydrationLoading surface="analytics" />}>
      <AnalyticsPageContent />
    </Suspense>
  );
}
