import type { BulletRewriteOutput, CoverLetterOutput, JdParseOutput, ResumeMatchOutput } from "@/lib/ai/types";

export type JobAiReportSnapshot = {
  jobId: string;
  jobTitle: string;
  company: string;
  exportedAt: string;
  jdParse?: JdParseOutput | null;
  match?: ResumeMatchOutput | null;
  bulletRewrite?: BulletRewriteOutput | null;
  coverLetter?: CoverLetterOutput | null;
};

export function buildJobAiReportJson(snapshot: JobAiReportSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}

export function buildJobAiReportText(snapshot: JobAiReportSnapshot): string {
  const lines: string[] = [
    `ApplyPilot · 岗位 AI 报告`,
    `导出时间：${snapshot.exportedAt}`,
    `岗位：${snapshot.company} · ${snapshot.jobTitle}`,
    `ID：${snapshot.jobId}`,
    "",
  ];
  if (snapshot.jdParse) {
    lines.push("── JD 解析 ──", snapshot.jdParse.summary, "", "核心职责:", ...snapshot.jdParse.coreResponsibilities.map((x, i) => `${i + 1}. ${x}`), "");
  }
  if (snapshot.match) {
    lines.push(
      "── 简历匹配 ──",
      `匹配分：${snapshot.match.fitScore}`,
      "优势:",
      ...snapshot.match.strengths.map((x) => `- ${x}`),
      "",
    );
  }
  if (snapshot.bulletRewrite?.items.length) {
    lines.push("── Bullet 改写 ──");
    snapshot.bulletRewrite.items.forEach((it, i) => {
      lines.push(`${i + 1}. 原：${it.originalBullet}`, `   改：${it.refinedBullet}`, `   原因：${it.reason}`, "");
    });
  }
  if (snapshot.coverLetter) {
    lines.push("── Cover Letter ──", snapshot.coverLetter.fullDraft, "");
  }
  if (!snapshot.jdParse && !snapshot.match && !snapshot.bulletRewrite && !snapshot.coverLetter) {
    lines.push("（尚无已生成的 AI 结果，请先在工作台运行各阶段分析。）");
  }
  return lines.join("\n");
}
