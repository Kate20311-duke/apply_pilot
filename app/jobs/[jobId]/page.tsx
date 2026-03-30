"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { routes } from "@/lib/routes";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { useSources } from "@/components/providers/SourcesDataProvider";
import { isPlausibleJobUrl, normalizeUrl, parseOptionalDate, validateRequired } from "@/lib/local/formValidation";
import type { ApplicationPhase, JobDates } from "@/lib/local/jobTypes";
import { PHASE_OPTIONS } from "@/lib/local/jobTypes";
import { getJobDetailMock } from "@/lib/mock/jobDetail";
import type { JobPriority } from "@/lib/mock/jobs";
import { toastMessages } from "@/lib/copy/toastMessages";
import { stateDemoCopy } from "@/lib/copy/stateDemoCopy";
import { JobWorkbenchLiveAi } from "@/components/jobs/JobWorkbenchLiveAi";
import { Toast } from "@/components/ui/Toast";
import { StatePanel } from "@/components/ui/StatePanel";

type Draft = {
  title: string;
  company: string;
  location: string;
  source: string;
  sourceId: string;
  sourceUrl: string;
  publishedAt: string;
  deadlineLabel: string;
  deadlineMeta: string;
  phase: ApplicationPhase;
  priority: JobPriority;
  matchPercent: number;
  jdText: string;
  dates: JobDates;
};

/** 设计还原：design/stitch-export/stitch_ai_applypilot/岗位详情 + AI 工作台/code.html */
export default function JobWorkbenchPage() {
  const params = useParams<{ jobId: string }>();
  const router = useRouter();
  const jobId = params?.jobId ?? "demo";
  const isLoadingDemo = jobId === "loading";
  const isErrorDemo = jobId === "error";

  const { getJob, updateJob, deleteJob, restoreJob, hydrated } = useJobs();
  const { sources, getSource } = useSources();
  const stored = jobId && !isLoadingDemo && !isErrorDemo ? getJob(jobId) : undefined;
  const showLive = Boolean(stored);
  const enabledSources = sources.filter((s) => s.enabled);

  const detail = useMemo(() => getJobDetailMock(jobId), [jobId]);

  const [phaseStatus, setPhaseStatus] = useState<"待优化" | "已投递" | "暂存">("待优化");
  const [toast, setToast] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    if (!stored) {
      setDraft(null);
      return;
    }
    setDraft({
      title: stored.title,
      company: stored.company,
      location: stored.location,
      source: stored.source,
      sourceId: stored.sourceId ?? "",
      sourceUrl: stored.sourceUrl ?? "",
      publishedAt: stored.publishedAt ?? "",
      deadlineLabel: stored.deadlineLabel,
      deadlineMeta: stored.deadlineMeta ?? "",
      phase: stored.phase,
      priority: stored.priority,
      matchPercent: stored.matchPercent,
      jdText: stored.jdText ?? "",
      dates: { ...stored.dates },
    });
  }, [stored]);

  function toastLater(ms = 1600) {
    window.setTimeout(() => setToast(null), ms);
  }

  function onPhaseChange(phase: ApplicationPhase) {
    if (!stored || stored.deletedAt) return;
    updateJob(stored.id, { phase });
    setDraft((d) => (d ? { ...d, phase } : null));
    setToast(toastMessages.phaseUpdated);
    toastLater();
  }

  function saveDraft() {
    if (!stored || !draft || stored.deletedAt) return;
    const err = validateRequired(draft.title, "岗位名称") || validateRequired(draft.company, "公司");
    if (err) {
      setToast(err);
      toastLater();
      return;
    }
    let publishedAt: string | undefined;
    if (draft.publishedAt.trim()) {
      const pr = parseOptionalDate(draft.publishedAt);
      if (!pr.ok) {
        setToast(pr.message);
        toastLater();
        return;
      }
      publishedAt = pr.value;
    }
    if (draft.sourceUrl.trim() && !isPlausibleJobUrl(draft.sourceUrl)) {
      setToast("岗位链接格式不正确");
      toastLater();
      return;
    }
    const dates: JobDates = {
      wishlistedAt: draft.dates.wishlistedAt?.trim() || undefined,
      appliedAt: draft.dates.appliedAt?.trim() || undefined,
      interviewAt: draft.dates.interviewAt?.trim() || undefined,
      rejectedAt: draft.dates.rejectedAt?.trim() || undefined,
      offerAt: draft.dates.offerAt?.trim() || undefined,
    };
    const src = draft.sourceId ? getSource(draft.sourceId) : undefined;
    const sourceLabel = draft.source.trim() || src?.name || "手动";
    updateJob(stored.id, {
      title: draft.title.trim(),
      company: draft.company.trim(),
      location: draft.location.trim(),
      source: sourceLabel,
      sourceId: draft.sourceId || undefined,
      sourceUrl: draft.sourceUrl.trim() ? normalizeUrl(draft.sourceUrl) : undefined,
      channelLabel: `来自: ${sourceLabel}`,
      publishedAt,
      deadlineLabel: draft.deadlineLabel.trim(),
      deadlineMeta: draft.deadlineMeta.trim() || undefined,
      phase: draft.phase,
      priority: draft.priority,
      matchPercent: Math.min(100, Math.max(0, Number(draft.matchPercent) || 0)),
      jdText: draft.jdText.trim() || undefined,
      dates,
    });
    setToast(toastMessages.jobSaved);
    toastLater();
  }

  function removeJob() {
    if (!stored) return;
    if (typeof window !== "undefined" && window.confirm(`将「${stored.company} · ${stored.title}」移到回收站？`)) {
      deleteJob(stored.id);
      setToast(toastMessages.jobDeleted);
      router.push(routes.jobs);
    }
  }

  const notFound = !isLoadingDemo && !isErrorDemo && hydrated && !stored && jobId !== "demo";
  const jobReadOnly = Boolean(stored?.deletedAt);

  return (
    <div className="workbench-scroll min-h-screen bg-[#f8f9fc] font-body text-on-surface antialiased">
      <nav className="fixed top-0 z-50 flex h-14 w-full items-center justify-between border-b border-slate-200 bg-white px-6">
        <div className="flex items-center gap-6">
          <span className="text-lg font-bold tracking-tight text-primary">
            ApplyPilot <span className="ml-1 font-normal text-slate-400">Workbench</span>
          </span>
          <div className="h-4 w-px bg-slate-200" />
          <div className="flex gap-4">
            <Link href={routes.dashboard} className="text-xs font-medium text-slate-500 transition-colors hover:text-primary">
              仪表盘
            </Link>
            <span className="text-xs font-semibold text-primary">求职工作台</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
            <span className="text-[11px] font-bold text-slate-600 uppercase">AI Engine Online</span>
          </div>
          <img
            alt="User"
            className="h-8 w-8 rounded-full"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBppZGLDPRYYQTnDZvDhLx72jsmTzUJW9uo1CzXlg_6XMMrf_HooRT3NfECOzudPjuRfhPLmxzv8NoIqOMENE439TCRtKMoumtMmP19IOS7_yXGLqSQfPCv8iD4_A4SALhdFoCG3g7TRxSMxzvqckaWTWQP11vm5fu9M3kYOoAkuhdUUUi92-K5Cw9pS9K7qCiCrlnJNNW7oMtosM9-5aaNXJMwtCk1JDPLB5IexAwbBXVyhWJxTE1sGCTXuPNwX8YRBTKLfQAJcsIJ"
          />
        </div>
      </nav>
      <div className="flex min-h-screen pt-14">
        <main className="flex-1 overflow-y-auto bg-[#f8f9fc] p-6 lg:ml-0">
          <div className="mx-auto max-w-5xl space-y-6">
            {isLoadingDemo ? (
              <StatePanel
                tone="loading"
                title="正在加载工作台..."
                description={stateDemoCopy.loadingDescription}
                secondaryAction={
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {stateDemoCopy.jobDetailLoadingHint}
                  </span>
                }
              />
            ) : isErrorDemo ? (
              <StatePanel
                tone="error"
                title="加载失败"
                description="这是本地 error 演示。你可以返回岗位列表重试。"
                primaryAction={
                  <Link
                    href={routes.jobs}
                    className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20 transition-all hover:opacity-90"
                  >
                    返回岗位列表
                  </Link>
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
            ) : null}
            {!isLoadingDemo && !isErrorDemo && !hydrated ? (
              <StatePanel tone="loading" title="正在加载本地数据" description="岗位与配置保存在本机浏览器。" />
            ) : null}
            {!isLoadingDemo && !isErrorDemo && hydrated && notFound ? (
              <StatePanel
                tone="neutral"
                title="未找到该岗位"
                description="链接无效或记录已删除。你可以在岗位列表中新建一条。"
                primaryAction={
                  <Link
                    href={routes.jobs}
                    className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/20 transition-all hover:opacity-90"
                  >
                    返回岗位列表
                  </Link>
                }
              />
            ) : null}
            {hydrated && !isLoadingDemo && !isErrorDemo && !notFound && showLive && draft && stored ? (
              <>
                {jobReadOnly ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <p className="font-bold">此岗位在回收站中，统计与追踪中已隐藏。</p>
                    <button
                      type="button"
                      className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white"
                      onClick={() => {
                        restoreJob(stored!.id);
                        setToast(toastMessages.jobRestored);
                        toastLater();
                      }}
                    >
                      恢复岗位
                    </button>
                  </div>
                ) : null}
                <section className="workbench-panel space-y-4 rounded-xl p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link href={routes.jobs} className="text-xs font-bold text-primary hover:underline">
                      ← 返回岗位列表
                    </Link>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={jobReadOnly}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-90 disabled:opacity-50"
                        onClick={saveDraft}
                      >
                        保存修改
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                        onClick={removeJob}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <label className="block text-[11px] font-bold text-slate-500">
                      公司
                      <input
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.company}
                        onChange={(e) => setDraft((d) => (d ? { ...d, company: e.target.value } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      岗位名称
                      <input
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.title}
                        onChange={(e) => setDraft((d) => (d ? { ...d, title: e.target.value } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      地点
                      <input
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.location}
                        onChange={(e) => setDraft((d) => (d ? { ...d, location: e.target.value } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      来源（展示名）
                      <input
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.source}
                        onChange={(e) => setDraft((d) => (d ? { ...d, source: e.target.value } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      关联来源
                      <select
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.sourceId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const src = id ? getSource(id) : undefined;
                          setDraft((d) => (d ? { ...d, sourceId: id, source: src?.name ?? d.source } : null));
                        }}
                      >
                        <option value="">（不关联）</option>
                        {enabledSources.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500 md:col-span-2">
                      岗位原始链接（可选，不抓取）
                      <input
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.sourceUrl}
                        onChange={(e) => setDraft((d) => (d ? { ...d, sourceUrl: e.target.value } : null))}
                        placeholder="https://..."
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      发布时间
                      <input
                        type="date"
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.publishedAt}
                        onChange={(e) => setDraft((d) => (d ? { ...d, publishedAt: e.target.value } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      截止日期（展示文案）
                      <input
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.deadlineLabel}
                        onChange={(e) => setDraft((d) => (d ? { ...d, deadlineLabel: e.target.value } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      截止备注（可选）
                      <input
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.deadlineMeta}
                        onChange={(e) => setDraft((d) => (d ? { ...d, deadlineMeta: e.target.value } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      匹配度 %
                      <input
                        type="number"
                        min={0}
                        max={100}
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.matchPercent}
                        onChange={(e) => setDraft((d) => (d ? { ...d, matchPercent: Number(e.target.value) } : null))}
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      当前状态
                      <select
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.phase}
                        onChange={(e) => onPhaseChange(e.target.value as ApplicationPhase)}
                      >
                        {PHASE_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-[11px] font-bold text-slate-500">
                      优先级
                      <select
                        disabled={jobReadOnly}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                        value={draft.priority}
                        onChange={(e) => {
                          const priority = e.target.value as JobPriority;
                          setDraft((d) => (d ? { ...d, priority } : null));
                          if (stored) updateJob(stored.id, { priority });
                          setToast(toastMessages.priorityUpdated);
                          toastLater();
                        }}
                      >
                        <option value="high">高</option>
                        <option value="medium">中</option>
                        <option value="low">低</option>
                      </select>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                    {(
                      [
                        ["wishlistedAt", "收藏日期"],
                        ["appliedAt", "投递日期"],
                        ["interviewAt", "面试日期"],
                        ["rejectedAt", "拒绝日期"],
                        ["offerAt", "Offer 日期"],
                      ] as const
                    ).map(([key, lab]) => (
                      <label key={key} className="block text-[10px] font-bold text-slate-500">
                        {lab}
                        <input
                          type="date"
                          disabled={jobReadOnly}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-1 py-1 text-[11px] disabled:bg-slate-50"
                          value={draft.dates[key] ?? ""}
                          onChange={(e) =>
                            setDraft((d) =>
                              d
                                ? {
                                    ...d,
                                    dates: { ...d.dates, [key]: e.target.value || undefined },
                                  }
                                : null,
                            )
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <label className="block text-[11px] font-bold text-slate-500">
                    JD 文本（可选）
                    <textarea
                      disabled={jobReadOnly}
                      className="mt-1 min-h-[100px] w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
                      value={draft.jdText}
                      onChange={(e) => setDraft((d) => (d ? { ...d, jdText: e.target.value } : null))}
                    />
                  </label>
                </section>
                <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
                  <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">JD 与匹配（本地记录）</h3>
                  </div>
                  <div className="p-6">
                    <p className="mb-2 text-xs font-bold text-primary">列表匹配度（手动）：{draft.matchPercent}%</p>
                    {stored?.aiOptimizedAt ? (
                      <p className="mb-2 text-[11px] font-bold text-green-700">已标记 AI 优化：{stored.aiOptimizedAt.slice(0, 10)}</p>
                    ) : null}
                    <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-xs whitespace-pre-wrap text-slate-600">
                      {draft.jdText.trim() ? draft.jdText : "尚未填写 JD，可在上方编辑。"}
                    </div>
                  </div>
                </section>
                <JobWorkbenchLiveAi
                  jobId={stored.id}
                  jobTitle={draft.title}
                  company={draft.company}
                  jdText={draft.jdText}
                  readOnly={jobReadOnly}
                  onToast={(msg) => {
                    setToast(msg);
                    toastLater();
                  }}
                />
              </>
            ) : null}
            {hydrated && !isLoadingDemo && !isErrorDemo && !notFound && !showLive && jobId === "demo" ? (
              <>
            <section className="workbench-panel flex flex-wrap items-center justify-between gap-4 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-100 bg-slate-50">
                  <span className="material-symbols-outlined text-primary">domain</span>
                </div>
                <div>
                  <h1 className="text-lg font-bold text-on-surface">{detail.workbench.title}</h1>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{detail.workbench.company}</span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span>{detail.workbench.location}</span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span className="font-medium text-primary">{detail.workbench.sourceLabel}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex rounded-lg bg-slate-100 p-1">
                  {(["待优化", "已投递", "暂存"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPhaseStatus(s)}
                      className={
                        s === phaseStatus
                          ? "rounded-md bg-white px-3 py-1 text-[11px] font-bold text-primary shadow-sm"
                          : "rounded-md px-3 py-1 text-[11px] font-bold text-slate-500 hover:text-slate-700"
                      }
                      title="本地状态切换（不接后端）"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <select className="rounded-lg border-slate-200 py-1.5 text-xs focus:ring-primary">
                  <option>优先级：高</option>
                  <option>优先级：中</option>
                  <option>优先级：低</option>
                </select>
              </div>
            </section>
            <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Phase 01: JD 深度解析</h3>
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">AI 已识别 12 个关键特征</span>
              </div>
              <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2">
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-bold">核心职责</h4>
                  <ul className="space-y-2">
                    {detail.workbench.jd.responsibilities.map((t, idx) => (
                      <li key={t} className="flex gap-2 text-xs text-slate-600">
                        <span className="font-bold text-primary">{String(idx + 1).padStart(2, "0")}</span> {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="mb-3 text-sm font-bold">技能要求 &amp; 关键词</h4>
                  <div className="flex flex-wrap gap-2">
                    {detail.workbench.jd.keywords.map((k) => (
                      <span key={k} className="rounded border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700">
                        {k}
                      </span>
                    ))}
                    {detail.workbench.jd.bonusKeywords.map((k) => (
                      <span key={k} className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Phase 02: 简历匹配诊断</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">匹配得分:</span>
                  <span className="text-lg font-black text-primary">{detail.workbench.match.scorePercent}%</span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
                <div className="space-y-4">
                  <h4 className="flex items-center gap-1 text-xs font-bold text-green-600">
                    <span className="material-symbols-outlined text-sm">check_circle</span> 匹配优势
                  </h4>
                  <ul className="space-y-2 text-xs font-medium text-slate-600">
                    {detail.workbench.match.strengths.map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-green-500" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <h4 className="flex items-center gap-1 text-xs font-bold text-error">
                    <span className="material-symbols-outlined text-sm">warning</span> 缺失项 / 风险
                  </h4>
                  <ul className="space-y-2 text-xs font-medium text-slate-600">
                    {detail.workbench.match.risks.map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-error" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col justify-center rounded-lg bg-primary/5 p-4">
                  <p className="mb-2 text-[11px] font-bold text-primary">AI 战略建议：</p>
                  <p className="text-xs italic leading-relaxed text-slate-600">
                    &quot;{detail.workbench.match.strategyAdvice}&quot;
                  </p>
                </div>
              </div>
            </section>
            <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Phase 03: 执行输出区</h3>
                <button type="button" className="flex items-center gap-1 text-[11px] font-bold text-primary hover:underline">
                  <span className="material-symbols-outlined text-sm">refresh</span> 重新生成
                </button>
              </div>
              <div className="space-y-8 p-6">
                <div className="space-y-3">
                  <div className="flex items-end justify-between">
                    <h4 className="flex items-center gap-2 text-sm font-bold">
                      <span className="material-symbols-outlined text-lg text-primary">edit_square</span> 简历 Bullet 改写建议
                    </h4>
                    <button
                      type="button"
                      className="rounded border border-primary/20 bg-primary/5 px-2 py-1 text-[10px] font-bold text-primary transition-all hover:bg-primary/10"
                    >
                      一键应用到简历
                    </button>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-2 font-mono text-[10px] text-slate-400">ORIGINAL:</p>
                    <p className="mb-3 text-xs text-slate-400 line-through">{detail.workbench.outputs.bulletOriginal}</p>
                    <p className="mb-2 font-mono text-[10px] text-primary">REFINED BY AI:</p>
                    <p className="text-xs font-medium text-slate-700">{detail.workbench.outputs.bulletRefined}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-sm font-bold">
                      <span className="material-symbols-outlined text-lg text-primary">mail</span> Cover Letter 预览
                    </h4>
                    <div className="font-label relative h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
                      {detail.workbench.outputs.coverLetterPreview.split("\\n").map((line, idx) => (
                        <span key={idx}>
                          {line}
                          <br />
                        </span>
                      ))}
                      <div className="sticky bottom-0 left-0 h-8 w-full bg-gradient-to-t from-white to-transparent" />
                    </div>
                    <button
                      type="button"
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 py-2 text-xs font-bold text-white transition-all hover:bg-black"
                      onClick={() => {
                        setToast("已复制（本地演示）");
                        window.setTimeout(() => setToast(null), 1600);
                      }}
                    >
                      <span className="material-symbols-outlined text-sm">content_copy</span> 复制文案
                    </button>
                  </div>
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-sm font-bold">
                      <span className="material-symbols-outlined text-lg text-primary">forum</span> 面试高频预测
                    </h4>
                    <div className="space-y-3">
                      {detail.workbench.outputs.interviewPredictions.map((it) => (
                        <div key={it.q} className="group rounded-lg border border-slate-100 p-3 transition-all hover:border-primary/20">
                          <p className="mb-1 text-xs font-bold text-slate-700 group-hover:text-primary">{it.q}</p>
                          <p className="text-[10px] text-slate-400">{it.hint}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
              </>
            ) : null}
          </div>
          <footer className="mt-12 flex flex-col items-center gap-2 border-t border-slate-200 py-6 opacity-50">
            <p className="text-[10px] font-medium text-slate-500">APPLYPILOT PROFESSIONAL WORKBENCH V2.4.1</p>
            <p className="text-[10px] text-slate-400">© 2024 AI Job Assistant. All data encrypted.</p>
          </footer>
        </main>
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-72 overflow-y-auto border-l border-slate-200 bg-white xl:block">
          <div className="p-6">
            <div className="mb-8 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Workflow Guide</span>
            </div>
            <nav className="space-y-1">
              <div className="step-active rounded-r-lg p-3">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black opacity-40">STEP 1</span>
                  <span className="text-xs font-bold">JD 自动化解析</span>
                </div>
                <p className="mt-1 text-[10px] opacity-70">提取 12 个关键技能点</p>
              </div>
              <div className="step-inactive cursor-pointer rounded-r-lg p-3 transition-colors hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black opacity-40">STEP 2</span>
                  <span className="text-xs font-medium">简历匹配度扫描</span>
                </div>
              </div>
              <div className="step-inactive cursor-pointer rounded-r-lg p-3 transition-colors hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black opacity-40">STEP 3</span>
                  <span className="text-xs font-medium">简历 Bullet 增强</span>
                </div>
              </div>
              <div className="step-inactive cursor-pointer rounded-r-lg p-3 transition-colors hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black opacity-40">STEP 4</span>
                  <span className="text-xs font-medium">生成个性化自荐信</span>
                </div>
              </div>
              <div className="step-inactive cursor-pointer rounded-r-lg p-3 transition-colors hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black opacity-40">STEP 5</span>
                  <span className="text-xs font-medium">面试预测与模考</span>
                </div>
              </div>
              <div className="step-inactive cursor-pointer rounded-r-lg border-l-2 border-slate-200 p-3 transition-colors hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black opacity-40">STEP 6</span>
                  <span className="text-xs font-medium">投递与状态追踪</span>
                </div>
              </div>
            </nav>
            <div className="mt-12 space-y-3">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-bold text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5"
                onClick={() => {
                  if (showLive && stored && !jobReadOnly) {
                    updateJob(stored.id, { aiOptimizedAt: new Date().toISOString() });
                    setToast(toastMessages.aiOptimized);
                    toastLater();
                    return;
                  }
                  setToast("已标记：已优化（本地演示）");
                  window.setTimeout(() => setToast(null), 1600);
                }}
              >
                标记为已优化
                <span className="material-symbols-outlined text-sm">verified</span>
              </button>
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-xs font-bold text-slate-600 transition-all hover:bg-slate-50"
                onClick={() => {
                  setToast("TODO：下载（本地占位）");
                  window.setTimeout(() => setToast(null), 1600);
                }}
              >
                下载优化后简历
                <span className="material-symbols-outlined text-sm">download</span>
              </button>
            </div>
            <div className="mt-12 border-t border-slate-100 pt-6">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-tighter text-slate-400">Quick Attachments</p>
              <div className="space-y-2">
                <div className="flex cursor-pointer items-center rounded border border-slate-100 bg-slate-50 p-2">
                  <span className="material-symbols-outlined mr-2 text-xs text-slate-400">description</span>
                  <span className="truncate text-[10px] text-slate-600">JD_Official.pdf</span>
                </div>
                <div className="flex cursor-pointer items-center rounded border border-slate-100 bg-slate-50 p-2">
                  <span className="material-symbols-outlined mr-2 text-xs text-slate-400">attachment</span>
                  <span className="truncate text-[10px] text-slate-600">My_Resume_V5.pdf</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
