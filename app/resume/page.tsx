"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { routes } from "@/lib/routes";
import { toastMessages } from "@/lib/copy/toastMessages";
import { loadResumeSummary, loadResumeText, saveResumeSummary, saveResumeText } from "@/lib/local/resumeRepo";
import { Toast } from "@/components/ui/Toast";

/** 全局简历入口：纯文本 + 摘要，与各岗位 AI 工作台共用 localStorage */
export default function ResumePage() {
  const [body, setBody] = useState("");
  const [summary, setSummary] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setBody(loadResumeText());
    setSummary(loadResumeSummary());
  }, []);

  function saveAll() {
    saveResumeText(body);
    saveResumeSummary(summary);
    setToast(toastMessages.resumeAllSaved);
  }

  function fillSummaryFromBody() {
    const t = body.trim().slice(0, 600);
    setSummary(t);
    if (t) setToast(toastMessages.resumeExcerptOk);
    else setToast("正文为空");
  }

  return (
    <div className="flex min-h-screen bg-background text-on-background">
      <aside className="sticky top-0 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200/50 bg-slate-50 p-4 lg:flex">
        <div className="mb-4 px-2 py-4">
          <Link href={routes.dashboard} className="text-xs font-bold text-primary hover:underline">
            ← 仪表盘
          </Link>
          <h1 className="mt-3 text-lg font-black text-slate-900">我的简历</h1>
          <p className="mt-1 text-[10px] text-slate-500">本地保存 · 供 AI 引用</p>
        </div>
        <nav className="flex flex-col gap-1 text-sm">
          <Link href={routes.jobs} className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
            岗位列表
          </Link>
          <Link href={routes.tracking} className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
            申请追踪
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-6 lg:p-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900">简历正文</h2>
              <p className="mt-1 text-xs text-slate-500">粘贴纯文本即可，无需富文本。与岗位详情页的「我的简历」区块同步。</p>
            </div>
            <button
              type="button"
              onClick={saveAll}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-90"
            >
              保存全部
            </button>
          </div>
          <textarea
            className="min-h-[240px] w-full rounded-xl border border-slate-200 p-3 font-mono text-xs leading-relaxed text-slate-800"
            placeholder="在此粘贴完整简历正文..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">求职背景摘要</h3>
              <button
                type="button"
                onClick={fillSummaryFromBody}
                className="text-[11px] font-bold text-primary hover:underline"
              >
                从正文截取摘要
              </button>
            </div>
            <p className="mb-2 text-[11px] text-slate-500">用于 Cover Letter、匹配分析时的背景输入；可手工润色。</p>
            <textarea
              className="min-h-[100px] w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-slate-800"
              placeholder="例如：3 年 B 端产品经验，负责过…"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>
        </div>
      </main>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
