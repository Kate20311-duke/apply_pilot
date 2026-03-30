"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { routes } from "@/lib/routes";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { useSources } from "@/components/providers/SourcesDataProvider";
import { isPlausibleJobUrl, normalizeUrl, parseOptionalDate, validateRequired } from "@/lib/local/formValidation";
import { toastMessages } from "@/lib/copy/toastMessages";
import { Toast } from "@/components/ui/Toast";
import type { ApplicationPhase } from "@/lib/local/jobTypes";
import { PHASE_OPTIONS } from "@/lib/local/jobTypes";
import type { JobCategory, JobPriority } from "@/lib/mock/jobs";

/** 手动新增岗位（本地持久化）— 布局对齐岗位列表侧栏 */
export default function NewJobPage() {
  const router = useRouter();
  const { addJob } = useJobs();
  const { sources, getSource } = useSources();
  const enabledSources = sources.filter((s) => s.enabled);
  const [toast, setToast] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [source, setSource] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [publishedAt, setPublishedAt] = useState("");
  const [deadlineLabel, setDeadlineLabel] = useState("");
  const [deadlineMeta, setDeadlineMeta] = useState("");
  const [phase, setPhase] = useState<ApplicationPhase>("toApply");
  const [priority, setPriority] = useState<JobPriority>("medium");
  const [category, setCategory] = useState<JobCategory>("other");
  const [matchPercent, setMatchPercent] = useState(75);
  const [jdText, setJdText] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateRequired(title, "岗位名称") || validateRequired(company, "公司");
    if (err) {
      setToast(err);
      return;
    }
    let pub: string | undefined;
    if (publishedAt.trim()) {
      const d = parseOptionalDate(publishedAt);
      if (!d.ok) {
        setToast(d.message);
        return;
      }
      pub = d.value;
    }
    if (sourceUrl.trim() && !isPlausibleJobUrl(sourceUrl)) {
      setToast("岗位链接格式不正确");
      return;
    }
    const src = sourceId ? getSource(sourceId) : undefined;
    const rec = addJob({
      title: title.trim(),
      company: company.trim(),
      location: location.trim() || "—",
      source: (src?.name ?? source.trim()) || "手动录入",
      sourceId: sourceId || undefined,
      sourceUrl: sourceUrl.trim() ? normalizeUrl(sourceUrl) : undefined,
      publishedAt: pub,
      deadlineLabel: deadlineLabel.trim() || "待定",
      deadlineMeta: deadlineMeta.trim() || undefined,
      phase,
      priority,
      category,
      matchPercent: Math.min(100, Math.max(0, matchPercent)),
      jdText: jdText.trim() || undefined,
    });
    setToast(toastMessages.jobCreated);
    window.setTimeout(() => router.push(routes.jobDetail(rec.id)), 400);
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
        </nav>
        <div className="mt-auto p-2">
          <Link
            href={routes.jobsNew}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 px-4 text-sm font-bold text-white shadow-md shadow-primary/20 transition-all hover:opacity-90 active:scale-95"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            添加岗位
          </Link>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-50 flex h-16 items-center border-b border-slate-200/50 bg-white/80 px-8 backdrop-blur-md">
          <Link href={routes.jobs} className="text-sm font-bold text-primary hover:underline">
            ← 返回岗位列表
          </Link>
        </header>
        <div className="mx-auto w-full max-w-2xl space-y-6 p-8">
          <div>
            <h2 className="text-2xl font-black text-on-surface">新增岗位</h2>
            <p className="mt-1 text-sm text-on-surface-variant">数据保存在本机浏览器（localStorage）</p>
          </div>
          <form onSubmit={submit} className="workbench-panel space-y-4 rounded-2xl p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold text-slate-500">
                岗位名称 *
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="block text-xs font-bold text-slate-500">
                公司 *
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </label>
              <label className="block text-xs font-bold text-slate-500">
                地点
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={location} onChange={(e) => setLocation(e.target.value)} />
              </label>
              <label className="block text-xs font-bold text-slate-500">
                关联来源
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  value={sourceId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSourceId(id);
                    const s = id ? getSource(id) : undefined;
                    if (s) setSource(s.name);
                  }}
                >
                  <option value="">（不关联 / 手动填写下方）</option>
                  {enabledSources.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-500 sm:col-span-2">
                来源展示名（可与上方关联同时填写）
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="如 LinkedIn / 内推"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </label>
              <label className="block text-xs font-bold text-slate-500 sm:col-span-2">
                岗位原始链接（可选，不抓取）
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="https://..."
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                />
              </label>
              <label className="block text-xs font-bold text-slate-500">
                发布时间
                <input type="date" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} />
              </label>
              <label className="block text-xs font-bold text-slate-500">
                截止日期（展示文案）
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="如 12-05 (15天后)"
                  value={deadlineLabel}
                  onChange={(e) => setDeadlineLabel(e.target.value)}
                />
              </label>
            </div>
            <label className="block text-xs font-bold text-slate-500">
              截止备注（可选）
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={deadlineMeta} onChange={(e) => setDeadlineMeta(e.target.value)} />
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-xs font-bold text-slate-500">
                当前状态
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={phase} onChange={(e) => setPhase(e.target.value as ApplicationPhase)}>
                  {PHASE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-500">
                优先级
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={priority} onChange={(e) => setPriority(e.target.value as JobPriority)}>
                  <option value="high">高</option>
                  <option value="medium">中</option>
                  <option value="low">低</option>
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-500">
                分类
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={category} onChange={(e) => setCategory(e.target.value as JobCategory)}>
                  <option value="tech">技术类</option>
                  <option value="product">产品类</option>
                  <option value="design">设计类</option>
                  <option value="other">其他</option>
                </select>
              </label>
            </div>
            <label className="block text-xs font-bold text-slate-500">
              匹配度 (0–100)
              <input
                type="number"
                min={0}
                max={100}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={matchPercent}
                onChange={(e) => setMatchPercent(Number(e.target.value))}
              />
            </label>
            <label className="block text-xs font-bold text-slate-500">
              JD 文本（可选）
              <textarea className="mt-1 min-h-[120px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={jdText} onChange={(e) => setJdText(e.target.value)} />
            </label>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/20 hover:opacity-90">
                保存岗位
              </button>
              <Link href={routes.jobs} className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50">
                取消
              </Link>
            </div>
          </form>
        </div>
      </main>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
