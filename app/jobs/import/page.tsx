"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { routes } from "@/lib/routes";
import { useJobs } from "@/components/providers/JobsDataProvider";
import { useSources } from "@/components/providers/SourcesDataProvider";
import { parseJobsCsv } from "@/lib/local/csvImportJobs";
import { isPlausibleJobUrl, normalizeUrl, parseOptionalDate, validateRequired } from "@/lib/local/formValidation";
import { parseJdPaste } from "@/lib/local/jdPasteHeuristic";
import type { ApplicationPhase } from "@/lib/local/jobTypes";
import { PHASE_OPTIONS } from "@/lib/local/jobTypes";
import type { JobCategory, JobPriority } from "@/lib/mock/jobs";
import { toastMessages } from "@/lib/copy/toastMessages";
import { Toast } from "@/components/ui/Toast";

type TabId = "paste" | "csv" | "link";

export default function ImportJobsPage() {
  const router = useRouter();
  const { addJob } = useJobs();
  const { sources, getSource } = useSources();
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("paste");

  const enabledSources = useMemo(() => sources.filter((s) => s.enabled), [sources]);

  // —— 粘贴 JD ——
  const [pasteRaw, setPasteRaw] = useState("");
  const [pTitle, setPTitle] = useState("");
  const [pCompany, setPCompany] = useState("");
  const [pLocation, setPLocation] = useState("");
  const [pPhase, setPPhase] = useState<ApplicationPhase>("toApply");
  const [pPriority, setPPriority] = useState<JobPriority>("medium");
  const [pCategory, setPCategory] = useState<JobCategory>("other");
  const [pDeadline, setPDeadline] = useState("待定");
  const [pPublished, setPPublished] = useState("");
  const [pSourceId, setPSourceId] = useState<string>("");
  const [pUrl, setPUrl] = useState("");

  function applyPasteHeuristic() {
    const r = parseJdPaste(pasteRaw);
    setPTitle(r.title);
    setPCompany(r.company);
    setPLocation(r.location);
    setToast(toastMessages.jobImportPasteFilled);
    window.setTimeout(() => setToast(null), 2000);
  }

  function submitPaste(e: React.FormEvent) {
    e.preventDefault();
    const err = validateRequired(pTitle, "岗位名称") || validateRequired(pCompany, "公司");
    if (err) {
      setToast(err);
      return;
    }
    let publishedAt: string | undefined;
    if (pPublished.trim()) {
      const d = parseOptionalDate(pPublished);
      if (!d.ok) {
        setToast(d.message);
        return;
      }
      publishedAt = d.value;
    }
    if (pUrl.trim() && !isPlausibleJobUrl(pUrl)) {
      setToast("岗位链接格式不正确");
      return;
    }
    const src = pSourceId ? getSource(pSourceId) : undefined;
    const rec = addJob({
      title: pTitle.trim(),
      company: pCompany.trim(),
      location: pLocation.trim() || "—",
      source: src?.name ?? "手动导入",
      sourceId: pSourceId || undefined,
      sourceUrl: pUrl.trim() ? normalizeUrl(pUrl) : undefined,
      publishedAt,
      deadlineLabel: pDeadline.trim() || "待定",
      phase: pPhase,
      priority: pPriority,
      category: pCategory,
      matchPercent: 72,
      jdText: pasteRaw.trim() || undefined,
      origin: "import",
    });
    setToast(toastMessages.jobImportSaved);
    window.setTimeout(() => router.push(routes.jobDetail(rec.id)), 400);
  }

  // —— CSV ——
  const [csvText, setCsvText] = useState("");

  function submitCsv(e: React.FormEvent) {
    e.preventDefault();
    const { rows, errors } = parseJobsCsv(csvText);
    if (rows.length === 0) {
      setToast(errors[0] ?? "没有可导入的行");
      return;
    }
    let lastId = "";
    for (const row of rows) {
      const r = addJob({
        title: row.title,
        company: row.company,
        location: row.location,
        source: row.source,
        publishedAt: row.publishedAt,
        deadlineLabel: row.deadlineLabel,
        phase: row.phase,
        priority: row.priority,
        category: row.category,
        matchPercent: 70,
        jdText: row.jdText,
        sourceUrl: row.sourceUrl ? normalizeUrl(row.sourceUrl) : undefined,
        origin: "import",
      });
      lastId = r.id;
    }
    setToast(toastMessages.jobImported(rows.length, errors.length || undefined));
    if (lastId) window.setTimeout(() => router.push(routes.jobDetail(lastId)), 500);
  }

  // —— 仅链接 ——
  const [linkUrl, setLinkUrl] = useState("");
  const [lTitle, setLTitle] = useState("");
  const [lCompany, setLCompany] = useState("");
  const [lSourceId, setLSourceId] = useState("");

  function submitLink(e: React.FormEvent) {
    e.preventDefault();
    if (!isPlausibleJobUrl(linkUrl)) {
      setToast("请输入有效链接（可省略 https://）");
      return;
    }
    const err = validateRequired(lTitle, "岗位名称") || validateRequired(lCompany, "公司");
    if (err) {
      setToast(err);
      return;
    }
    const src = lSourceId ? getSource(lSourceId) : undefined;
    const rec = addJob({
      title: lTitle.trim(),
      company: lCompany.trim(),
      location: "—",
      source: src?.name ?? "链接收藏",
      sourceId: lSourceId || undefined,
      sourceUrl: normalizeUrl(linkUrl),
      deadlineLabel: "待定",
      phase: "wishlist",
      priority: "medium",
      category: "other",
      matchPercent: 65,
      jdText: `原始链接：${normalizeUrl(linkUrl)}`,
      origin: "import",
    });
    setToast(toastMessages.jobLinkSavedWishlist);
    window.setTimeout(() => router.push(routes.jobDetail(rec.id)), 400);
  }

  return (
    <div className="flex min-h-screen bg-background text-on-background">
      <aside className="sticky top-0 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200/50 bg-slate-50 p-4 lg:flex">
        <div className="mb-4 flex items-center gap-3 px-2 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined">upload_file</span>
          </div>
          <div>
            <h1 className="text-lg font-black leading-none tracking-tight text-slate-900">导入岗位</h1>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-slate-500">本地 · 无爬虫</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          <Link href={routes.jobs} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-500 hover:bg-slate-200/50">
            <span className="material-symbols-outlined">work</span>
            岗位列表
          </Link>
          <Link href={routes.jobsNew} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-500 hover:bg-slate-200/50">
            <span className="material-symbols-outlined">add</span>
            表单新增
          </Link>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={routes.jobs} className="text-sm font-bold text-primary hover:underline">
            ← 返回列表
          </Link>
        </div>
        <h2 className="text-2xl font-black text-slate-900">手动导入</h2>
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          {(
            [
              ["paste", "粘贴 JD"],
              ["csv", "CSV"],
              ["link", "仅链接"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-4 py-2 text-xs font-bold ${tab === id ? "bg-primary text-white" : "bg-slate-100 text-slate-600"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "paste" ? (
          <form onSubmit={submitPaste} className="space-y-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <label className="block text-xs font-bold text-slate-500">
              粘贴完整 JD
              <textarea
                className="mt-1 min-h-[160px] w-full rounded-lg border border-slate-200 p-3 text-sm"
                value={pasteRaw}
                onChange={(e) => setPasteRaw(e.target.value)}
                placeholder="粘贴职位描述文本…"
              />
            </label>
            <button type="button" className="text-xs font-bold text-primary hover:underline" onClick={applyPasteHeuristic}>
              从首行/次行提取标题与公司（启发式）
            </button>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="text-xs font-bold text-slate-500">
                岗位名称 *
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={pTitle} onChange={(e) => setPTitle(e.target.value)} />
              </label>
              <label className="text-xs font-bold text-slate-500">
                公司 *
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={pCompany} onChange={(e) => setPCompany(e.target.value)} />
              </label>
              <label className="text-xs font-bold text-slate-500">
                地点
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={pLocation} onChange={(e) => setPLocation(e.target.value)} />
              </label>
              <label className="text-xs font-bold text-slate-500">
                关联来源
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
                  value={pSourceId}
                  onChange={(e) => setPSourceId(e.target.value)}
                >
                  <option value="">（不关联）</option>
                  {enabledSources.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-500">
                岗位原始链接（可选，不抓取）
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
                  value={pUrl}
                  onChange={(e) => setPUrl(e.target.value)}
                  placeholder="https://..."
                />
              </label>
              <label className="text-xs font-bold text-slate-500">
                发布时间（YYYY-MM-DD）
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
                  value={pPublished}
                  onChange={(e) => setPPublished(e.target.value)}
                  placeholder="2026-03-01"
                />
              </label>
              <label className="text-xs font-bold text-slate-500">
                截止展示文案
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={pDeadline} onChange={(e) => setPDeadline(e.target.value)} />
              </label>
              <label className="text-xs font-bold text-slate-500">
                状态
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={pPhase} onChange={(e) => setPPhase(e.target.value as ApplicationPhase)}>
                  {PHASE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-500">
                优先级
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
                  value={pPriority}
                  onChange={(e) => setPPriority(e.target.value as JobPriority)}
                >
                  <option value="high">高</option>
                  <option value="medium">中</option>
                  <option value="low">低</option>
                </select>
              </label>
              <label className="text-xs font-bold text-slate-500">
                分类
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as JobCategory)}
                >
                  <option value="tech">技术</option>
                  <option value="product">产品</option>
                  <option value="design">设计</option>
                  <option value="other">其他</option>
                </select>
              </label>
            </div>
            <button type="submit" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-90">
              保存岗位
            </button>
          </form>
        ) : null}

        {tab === "csv" ? (
          <form onSubmit={submitCsv} className="space-y-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-xs text-slate-600">
              首行为表头，至少包含 <code className="rounded bg-slate-100 px-1">title</code> 与{" "}
              <code className="rounded bg-slate-100 px-1">company</code> 列（可用中文「岗位」「公司」）。可选：location, source, phase, priority,
              category, deadlineLabel, publishedAt, jdText, sourceUrl。
            </p>
            <textarea
              className="min-h-[200px] w-full rounded-lg border border-slate-200 p-3 font-mono text-xs"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`title,company,location,source\n工程师,某司,上海,CSV 导入`}
            />
            <button type="submit" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-90">
              解析并导入
            </button>
          </form>
        ) : null}

        {tab === "link" ? (
          <form onSubmit={submitLink} className="space-y-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <label className="block text-xs font-bold text-slate-500">
              岗位链接 *（仅保存，不抓取页面）
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="jobs.example.com/123"
              />
            </label>
            <label className="block text-xs font-bold text-slate-500">
              岗位名称 *
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={lTitle} onChange={(e) => setLTitle(e.target.value)} />
            </label>
            <label className="block text-xs font-bold text-slate-500">
              公司 *
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={lCompany} onChange={(e) => setLCompany(e.target.value)} />
            </label>
            <label className="block text-xs font-bold text-slate-500">
              关联来源
              <select className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={lSourceId} onChange={(e) => setLSourceId(e.target.value)}>
                <option value="">（不关联）</option>
                {enabledSources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-90">
              保存为收藏岗位
            </button>
          </form>
        ) : null}

        <Toast message={toast} onDone={() => setToast(null)} />
      </main>
    </div>
  );
}
