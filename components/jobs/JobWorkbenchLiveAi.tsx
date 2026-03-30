"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { actionCoverLetter, actionMatchResume, actionParseJd, actionRewriteBullets } from "@/app/actions/ai";
import type { BulletRewriteOutput, CoverLetterOutput, JdParseOutput, ResumeMatchOutput } from "@/lib/ai/types";
import { downloadTextFile } from "@/lib/client/downloadText";
import { formatAiDone } from "@/lib/copy/formatAiToast";
import { toastMessages } from "@/lib/copy/toastMessages";
import { loadJobAiCache, saveJobAiCache } from "@/lib/local/jobAiCacheRepo";
import { buildJobAiReportJson, buildJobAiReportText } from "@/lib/local/exportJobAiReport";
import { loadResumeSummary, loadResumeText, saveResumeText } from "@/lib/local/resumeRepo";
import { routes } from "@/lib/routes";

type BlockState = "idle" | "loading" | "success" | "error";

function formatJdForCopy(o: JdParseOutput): string {
  const lines = [
    "【JD 解析】",
    "",
    "摘要：",
    o.summary,
    "",
    "核心职责：",
    ...o.coreResponsibilities.map((x, i) => `${i + 1}. ${x}`),
    "",
    "必备技能：",
    ...o.requiredSkills.map((x) => `- ${x}`),
    "",
    "加分项：",
    ...o.preferredSkills.map((x) => `- ${x}`),
    "",
    "关键词：",
    o.keywords.join("、"),
  ];
  return lines.join("\n");
}

function formatBulletForCopy(o: BulletRewriteOutput): string {
  return o.items
    .map(
      (it, i) =>
        `【${i + 1}】原句：${it.originalBullet}\n改写：${it.refinedBullet}\n原因：${it.reason}\n关键词：${it.relatedKeywords.join("、")}\n`,
    )
    .join("\n");
}

function formatCoverForCopy(o: CoverLetterOutput): string {
  return [
    "【Cover Letter】",
    "",
    "开篇：",
    o.opening,
    "",
    "匹配段：",
    o.matchParagraph,
    "",
    "意向段：",
    o.interestParagraph,
    "",
    "结尾：",
    o.closing,
    "",
    "—— 完整成稿 ——",
    o.fullDraft,
  ].join("\n");
}

function formatMatchForCopy(o: ResumeMatchOutput): string {
  return [
    "【简历匹配分析】",
    "",
    `AI 匹配分：${o.fitScore}`,
    "",
    "优势：",
    ...o.strengths.map((x) => `- ${x}`),
    "",
    "缺失关键词：",
    ...o.missingKeywords.map((x) => `- ${x}`),
    "",
    "经验缺口：",
    ...o.experienceGaps.map((x) => `- ${x}`),
    "",
    "建议强调经历：",
    ...o.emphasizeExperiences.map((x) => `- ${x}`),
    "",
    "风险备注：",
    ...o.riskNotes.map((x) => `- ${x}`),
  ].join("\n");
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function JobWorkbenchLiveAi(props: {
  jobId: string;
  jobTitle: string;
  company: string;
  jdText: string;
  readOnly: boolean;
  onToast: (msg: string) => void;
}) {
  const { jobId, jobTitle, company, jdText, readOnly, onToast } = props;

  const [resumeText, setResumeText] = useState("");
  const [jdState, setJdState] = useState<BlockState>("idle");
  const [jdErr, setJdErr] = useState<string | null>(null);
  const [jdData, setJdData] = useState<JdParseOutput | null>(null);
  const [jdMode, setJdMode] = useState<"mock" | "live" | null>(null);

  const [matchState, setMatchState] = useState<BlockState>("idle");
  const [matchErr, setMatchErr] = useState<string | null>(null);
  const [matchData, setMatchData] = useState<ResumeMatchOutput | null>(null);
  const [matchMode, setMatchMode] = useState<"mock" | "live" | null>(null);

  const [bulletDraft, setBulletDraft] = useState("");
  const [bulletState, setBulletState] = useState<BlockState>("idle");
  const [bulletErr, setBulletErr] = useState<string | null>(null);
  const [bulletData, setBulletData] = useState<BulletRewriteOutput | null>(null);
  const [bulletMode, setBulletMode] = useState<"mock" | "live" | null>(null);

  const [coverSummary, setCoverSummary] = useState("");
  const [coverState, setCoverState] = useState<BlockState>("idle");
  const [coverErr, setCoverErr] = useState<string | null>(null);
  const [coverData, setCoverData] = useState<CoverLetterOutput | null>(null);
  const [coverMode, setCoverMode] = useState<"mock" | "live" | null>(null);

  useEffect(() => {
    setResumeText(loadResumeText());
    const c = loadJobAiCache(jobId);
    setJdData(c?.jdParse ?? null);
    setJdState(c?.jdParse ? "success" : "idle");
    setJdErr(null);
    setJdMode(null);
    setMatchData(c?.match ?? null);
    setMatchState(c?.match ? "success" : "idle");
    setMatchErr(null);
    setMatchMode(null);
    setBulletDraft(c?.bulletInputDraft ?? "");
    setCoverSummary(c?.coverSummaryDraft !== undefined ? c.coverSummaryDraft : loadResumeSummary());
    setBulletData(c?.bulletRewrite ?? null);
    setBulletState(c?.bulletRewrite ? "success" : "idle");
    setBulletErr(null);
    setBulletMode(null);
    setCoverData(c?.coverLetter ?? null);
    setCoverState(c?.coverLetter ? "success" : "idle");
    setCoverErr(null);
    setCoverMode(null);
  }, [jobId]);

  const persistJd = useCallback(
    (data: JdParseOutput) => {
      setJdData(data);
      saveJobAiCache(jobId, { jdParse: data });
    },
    [jobId],
  );

  const persistMatch = useCallback(
    (data: ResumeMatchOutput) => {
      setMatchData(data);
      saveJobAiCache(jobId, { match: data });
    },
    [jobId],
  );

  const persistBullet = useCallback(
    (data: BulletRewriteOutput) => {
      setBulletData(data);
      saveJobAiCache(jobId, { bulletRewrite: data });
    },
    [jobId],
  );

  const persistCover = useCallback(
    (data: CoverLetterOutput) => {
      setCoverData(data);
      saveJobAiCache(jobId, { coverLetter: data });
    },
    [jobId],
  );

  function saveResume() {
    saveResumeText(resumeText);
    onToast(toastMessages.resumeSaved);
  }

  function exportAiReport(kind: "txt" | "json") {
    const snapshot = {
      jobId,
      jobTitle,
      company,
      exportedAt: new Date().toISOString(),
      jdParse: jdData,
      match: matchData,
      bulletRewrite: bulletData,
      coverLetter: coverData,
    };
    const safeSlug = `${company}-${jobTitle}`.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]+/g, "-").slice(0, 40);
    if (kind === "json") {
      downloadTextFile(`applypilot-ai-${safeSlug || jobId}.json`, buildJobAiReportJson(snapshot), "application/json;charset=utf-8");
      onToast(toastMessages.exportJsonOk);
    } else {
      downloadTextFile(`applypilot-ai-${safeSlug || jobId}.txt`, buildJobAiReportText(snapshot), "text/plain;charset=utf-8");
      onToast(toastMessages.exportTxtOk);
    }
  }

  async function runJd(regen: boolean) {
    if (readOnly) return;
    setJdState("loading");
    setJdErr(null);
    const res = await actionParseJd({ jobTitle, company, jdText });
    if (!res.ok) {
      setJdState("error");
      setJdErr(res.error);
      onToast(toastMessages.aiJdFailed);
      return;
    }
    setJdMode(res.mode);
    persistJd(res.data);
    setJdState("success");
    onToast(formatAiDone("解析 JD", res.mode, regen));
  }

  async function runMatch(regen: boolean) {
    if (readOnly) return;
    setMatchState("loading");
    setMatchErr(null);
    const res = await actionMatchResume({ jdText, resumeText, jobTitle, company });
    if (!res.ok) {
      setMatchState("error");
      setMatchErr(res.error);
      onToast(toastMessages.aiMatchFailed);
      return;
    }
    setMatchMode(res.mode);
    persistMatch(res.data);
    setMatchState("success");
    onToast(formatAiDone("匹配分析", res.mode, regen));
  }

  async function runBullet(regen: boolean) {
    if (readOnly) return;
    saveJobAiCache(jobId, { bulletInputDraft: bulletDraft });
    setBulletState("loading");
    setBulletErr(null);
    const res = await actionRewriteBullets({ jdText, resumeBullets: bulletDraft, jobTitle, company });
    if (!res.ok) {
      setBulletState("error");
      setBulletErr(res.error);
      onToast(toastMessages.aiBulletFailed);
      return;
    }
    setBulletMode(res.mode);
    persistBullet(res.data);
    setBulletState("success");
    onToast(formatAiDone("生成 Bullet 建议", res.mode, regen));
  }

  async function runCover(regen: boolean) {
    if (readOnly) return;
    saveJobAiCache(jobId, { coverSummaryDraft: coverSummary });
    setCoverState("loading");
    setCoverErr(null);
    const res = await actionCoverLetter({
      company,
      jobTitle,
      jdText,
      userBackgroundSummary: coverSummary,
    });
    if (!res.ok) {
      setCoverState("error");
      setCoverErr(res.error);
      onToast(toastMessages.aiCoverFailed);
      return;
    }
    setCoverMode(res.mode);
    persistCover(res.data);
    setCoverState("success");
    onToast(formatAiDone("生成求职信", res.mode, regen));
  }

  const keywordCount = jdData ? jdData.keywords.length : 0;

  return (
    <>
      <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">我的简历（本地全局）</h3>
        </div>
        <div className="space-y-3 p-6">
          <p className="text-[11px] text-slate-500">
            粘贴纯文本简历，保存后可在各岗位的「简历匹配分析」中复用。数据仅存于本机浏览器。
          </p>
          <textarea
            disabled={readOnly}
            className="min-h-[120px] w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
            placeholder="在此粘贴简历正文…"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={readOnly}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-90 disabled:opacity-50"
              onClick={saveResume}
            >
              保存简历文本
            </button>
            <Link
              href={routes.resume}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              在简历中心编辑摘要
            </Link>
            <span className="mx-1 hidden h-4 w-px bg-slate-200 sm:inline-block" />
            <button
              type="button"
              disabled={readOnly}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              onClick={() => exportAiReport("txt")}
            >
              导出 AI 报告（TXT）
            </button>
            <button
              type="button"
              disabled={readOnly}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              onClick={() => exportAiReport("json")}
            >
              导出 JSON
            </button>
          </div>
        </div>
      </section>

      <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50 px-6 py-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Phase 01: JD 深度解析</h3>
          <div className="flex flex-wrap items-center gap-2">
            {jdState === "success" && jdData ? (
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                已识别 {keywordCount} 个关键词
              </span>
            ) : null}
            {jdMode ? (
              <span className="text-[10px] font-bold uppercase text-slate-400">{jdMode === "mock" ? "Mock" : "Live"}</span>
            ) : null}
            <button
              type="button"
              disabled={readOnly || jdState === "loading"}
              className="rounded-lg bg-primary px-3 py-1 text-[11px] font-bold text-white disabled:opacity-50"
              onClick={() => runJd(Boolean(jdData))}
            >
              {jdData ? "重新生成" : "开始分析"}
            </button>
            <button
              type="button"
              disabled={readOnly || !jdData}
              className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 disabled:opacity-50"
              onClick={async () => {
                if (!jdData) return;
                const ok = await copyText(formatJdForCopy(jdData));
                onToast(ok ? toastMessages.aiJdCopied : toastMessages.copyFailed);
              }}
            >
              复制内容
            </button>
          </div>
        </div>
        <div className="p-6">
          {jdState === "loading" ? (
            <p className="text-xs text-slate-500">正在解析 JD…</p>
          ) : jdState === "error" ? (
            <p className="text-xs text-error">{jdErr ?? "解析失败"}</p>
          ) : jdState === "success" && jdData ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-bold">摘要</h4>
                <p className="text-xs leading-relaxed text-slate-600">{jdData.summary}</p>
                <h4 className="mb-3 mt-6 flex items-center gap-2 text-sm font-bold">核心职责</h4>
                <ul className="space-y-2">
                  {jdData.coreResponsibilities.map((t, idx) => (
                    <li key={`${idx}-${t.slice(0, 12)}`} className="flex gap-2 text-xs text-slate-600">
                      <span className="font-bold text-primary">{String(idx + 1).padStart(2, "0")}</span> {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-bold">必备技能</h4>
                <ul className="mb-4 list-disc space-y-1 pl-4 text-xs text-slate-600">
                  {jdData.requiredSkills.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h4 className="mb-2 text-sm font-bold">加分项</h4>
                <ul className="mb-4 list-disc space-y-1 pl-4 text-xs text-slate-600">
                  {jdData.preferredSkills.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h4 className="mb-3 text-sm font-bold">关键词</h4>
                <div className="flex flex-wrap gap-2">
                  {jdData.keywords.map((k) => (
                    <span
                      key={k}
                      className="rounded border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">点击「开始分析」从上方 JD 文本生成结构化解析。</p>
          )}
        </div>
      </section>

      <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50 px-6 py-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Phase 02: 简历匹配诊断</h3>
          <div className="flex flex-wrap items-center gap-2">
            {matchState === "success" && matchData ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold">AI 匹配分:</span>
                <span className="text-lg font-black text-primary">{matchData.fitScore}</span>
              </div>
            ) : null}
            {matchMode ? (
              <span className="text-[10px] font-bold uppercase text-slate-400">{matchMode === "mock" ? "Mock" : "Live"}</span>
            ) : null}
            <button
              type="button"
              disabled={readOnly || matchState === "loading"}
              className="rounded-lg bg-primary px-3 py-1 text-[11px] font-bold text-white disabled:opacity-50"
              onClick={() => runMatch(Boolean(matchData))}
            >
              {matchData ? "重新生成" : "开始分析"}
            </button>
            <button
              type="button"
              disabled={readOnly || !matchData}
              className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 disabled:opacity-50"
              onClick={async () => {
                if (!matchData) return;
                const ok = await copyText(formatMatchForCopy(matchData));
                onToast(ok ? toastMessages.aiMatchCopied : toastMessages.copyFailed);
              }}
            >
              复制内容
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
          {matchState === "loading" ? (
            <p className="text-xs text-slate-500 lg:col-span-3">正在分析简历与 JD…</p>
          ) : matchState === "error" ? (
            <p className="text-xs text-error lg:col-span-3">{matchErr ?? "分析失败"}</p>
          ) : matchState === "success" && matchData ? (
            <>
              <div className="space-y-4">
                <h4 className="flex items-center gap-1 text-xs font-bold text-green-600">
                  <span className="material-symbols-outlined text-sm">check_circle</span> 匹配优势
                </h4>
                <ul className="space-y-2 text-xs font-medium text-slate-600">
                  {matchData.strengths.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-green-500" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="flex items-center gap-1 text-xs font-bold text-amber-700">
                  <span className="material-symbols-outlined text-sm">tag</span> 缺失关键词
                </h4>
                <ul className="space-y-2 text-xs font-medium text-slate-600">
                  {matchData.missingKeywords.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500" />
                      {t}
                    </li>
                  ))}
                </ul>
                <h4 className="mt-4 flex items-center gap-1 text-xs font-bold text-error">
                  <span className="material-symbols-outlined text-sm">warning</span> 风险备注
                </h4>
                <ul className="space-y-2 text-xs font-medium text-slate-600">
                  {matchData.riskNotes.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-error" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-700">经验缺口</h4>
                <ul className="space-y-2 text-xs text-slate-600">
                  {matchData.experienceGaps.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="rounded-lg bg-primary/5 p-4">
                  <p className="mb-2 text-[11px] font-bold text-primary">建议强调经历</p>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {matchData.emphasizeExperiences.map((t) => (
                      <li key={t}>· {t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500 lg:col-span-3">点击「开始分析」对比 JD 与「我的简历」文本。</p>
          )}
        </div>
      </section>

      <section className="workbench-panel overflow-hidden rounded-xl shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Phase 03: 执行输出区</h3>
          <p className="mt-1 text-[10px] text-slate-500">Bullet 改写与 Cover Letter 结构化输出（卡片展示）</p>
        </div>
        <div className="space-y-10 p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h4 className="flex items-center gap-2 text-sm font-bold">
                  <span className="material-symbols-outlined text-lg text-primary">edit_square</span> 简历 Bullet 改写建议
                </h4>
                <p className="mt-1 text-[11px] text-slate-500">每行一条要点；可先保存简历再点「从简历按行填充」。</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {bulletMode ? (
                  <span className="text-[10px] font-bold uppercase text-slate-400">{bulletMode === "mock" ? "Mock" : "Live"}</span>
                ) : null}
                <button
                  type="button"
                  disabled={readOnly}
                  className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 disabled:opacity-50"
                  onClick={() => {
                    const lines = resumeText
                      .split(/\r?\n/)
                      .map((l) => l.trim())
                      .filter(Boolean);
                    setBulletDraft(lines.join("\n"));
                    saveJobAiCache(jobId, { bulletInputDraft: lines.join("\n") });
                    onToast(lines.length ? toastMessages.resumeLinesFilled : toastMessages.resumeEmptyShort);
                  }}
                >
                  从简历按行填充
                </button>
                <button
                  type="button"
                  disabled={readOnly || bulletState === "loading"}
                  className="rounded-lg bg-primary px-3 py-1 text-[11px] font-bold text-white disabled:opacity-50"
                  onClick={() => runBullet(Boolean(bulletData))}
                >
                  {bulletData ? "重新生成" : "开始分析"}
                </button>
                <button
                  type="button"
                  disabled={readOnly || !bulletData?.items.length}
                  className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 disabled:opacity-50"
                  onClick={async () => {
                    if (!bulletData) return;
                    const ok = await copyText(formatBulletForCopy(bulletData));
                    onToast(ok ? toastMessages.aiBulletsCopied : toastMessages.copyFailed);
                  }}
                >
                  复制内容
                </button>
              </div>
            </div>
            <textarea
              disabled={readOnly}
              className="min-h-[88px] w-full rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-xs disabled:bg-slate-50"
              placeholder={"每行一条，例如：\n负责核心业务模块迭代，协调 4 个研发小组…"}
              value={bulletDraft}
              onChange={(e) => setBulletDraft(e.target.value)}
              onBlur={() => saveJobAiCache(jobId, { bulletInputDraft: bulletDraft })}
            />
            {bulletState === "loading" ? (
              <p className="text-xs text-slate-500">正在生成改写建议…</p>
            ) : bulletState === "error" ? (
              <p className="text-xs text-error">{bulletErr ?? "生成失败"}</p>
            ) : bulletState === "success" && bulletData?.items.length ? (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {bulletData.items.map((it, idx) => (
                  <div
                    key={`${idx}-${it.originalBullet.slice(0, 24)}`}
                    className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm"
                  >
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">原句 {idx + 1}</p>
                    <p className="mb-3 text-xs text-slate-500 line-through">{it.originalBullet}</p>
                    <p className="mb-1 text-[10px] font-bold uppercase text-primary">改写</p>
                    <p className="mb-3 text-xs font-medium text-slate-800">{it.refinedBullet}</p>
                    <p className="mb-1 text-[10px] font-bold text-slate-500">修改原因</p>
                    <p className="mb-3 text-xs text-slate-600">{it.reason}</p>
                    <p className="mb-1 text-[10px] font-bold text-slate-500">对齐关键词</p>
                    <div className="flex flex-wrap gap-1">
                      {it.relatedKeywords.map((kw) => (
                        <span
                          key={`${idx}-${kw}`}
                          className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">填写 Bullet 后点击「开始分析」查看结构化卡片。</p>
            )}
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h4 className="flex items-center gap-2 text-sm font-bold">
                  <span className="material-symbols-outlined text-lg text-primary">mail</span> Cover Letter 生成
                </h4>
                <p className="mt-1 text-[11px] text-slate-500">「求职背景摘要」可手写或从简历摘要；与岗位 JD 一并送入模型。</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {coverMode ? (
                  <span className="text-[10px] font-bold uppercase text-slate-400">{coverMode === "mock" ? "Mock" : "Live"}</span>
                ) : null}
                <button
                  type="button"
                  disabled={readOnly}
                  className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 disabled:opacity-50"
                  onClick={() => {
                    const t = resumeText.trim().slice(0, 800);
                    setCoverSummary(t);
                    saveJobAiCache(jobId, { coverSummaryDraft: t });
                    onToast(t ? toastMessages.resumeExcerpt800ForCover : toastMessages.resumeEmptyShort);
                  }}
                >
                  从简历摘录摘要
                </button>
                <button
                  type="button"
                  disabled={readOnly || coverState === "loading"}
                  className="rounded-lg bg-primary px-3 py-1 text-[11px] font-bold text-white disabled:opacity-50"
                  onClick={() => runCover(Boolean(coverData))}
                >
                  {coverData ? "重新生成" : "开始生成"}
                </button>
                <button
                  type="button"
                  disabled={readOnly || !coverData}
                  className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 disabled:opacity-50"
                  onClick={async () => {
                    if (!coverData) return;
                    const ok = await copyText(formatCoverForCopy(coverData));
                    onToast(ok ? toastMessages.aiCoverCopied : toastMessages.copyFailed);
                  }}
                >
                  复制内容
                </button>
              </div>
            </div>
            <textarea
              disabled={readOnly}
              className="min-h-[72px] w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-50"
              placeholder="简要概括你的专业背景、核心成就、与岗位相关的经历（无需重复全文简历）…"
              value={coverSummary}
              onChange={(e) => setCoverSummary(e.target.value)}
              onBlur={() => saveJobAiCache(jobId, { coverSummaryDraft: coverSummary })}
            />
            {coverState === "loading" ? (
              <p className="text-xs text-slate-500">正在生成求职信…</p>
            ) : coverState === "error" ? (
              <p className="text-xs text-error">{coverErr ?? "生成失败"}</p>
            ) : coverState === "success" && coverData ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(
                    [
                      ["opening", "开篇", coverData.opening],
                      ["match", "匹配段落", coverData.matchParagraph],
                      ["interest", "意向 / 价值", coverData.interestParagraph],
                      ["closing", "结尾", coverData.closing],
                    ] as const
                  ).map(([key, label, text]) => (
                    <div key={key} className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                      <p className="text-xs leading-relaxed text-slate-700">{text}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="mb-2 text-[10px] font-bold uppercase text-primary">完整成稿</p>
                  <div className="max-h-56 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                    {coverData.fullDraft}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">填写背景摘要后点击「开始生成」。</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
