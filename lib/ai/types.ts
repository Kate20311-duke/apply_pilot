/** AI 调用统一结果（便于页面处理 loading / error） */
export type AiResult<T> =
  | { ok: true; data: T; mode: "mock" | "live" }
  | { ok: false; error: string; mode?: "mock" | "live" };

/** JD 解析 — 输入 */
export type JdParseInput = {
  jobTitle: string;
  company: string;
  jdText: string;
};

/** JD 解析 — 输出 */
export type JdParseOutput = {
  coreResponsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  keywords: string[];
  summary: string;
};

/** 简历匹配 — 输入 */
export type ResumeMatchInput = {
  jdText: string;
  resumeText: string;
  jobTitle?: string;
  company?: string;
};

/** 简历匹配 — 输出 */
export type ResumeMatchOutput = {
  strengths: string[];
  missingKeywords: string[];
  experienceGaps: string[];
  emphasizeExperiences: string[];
  /** 0–100 */
  fitScore: number;
  riskNotes: string[];
};

/** 单条 Bullet 改写结果 */
export type BulletRewriteItem = {
  originalBullet: string;
  refinedBullet: string;
  /** 修改原因 / 对齐 JD 的说明 */
  reason: string;
  /** 从 JD 对齐到的关键词 */
  relatedKeywords: string[];
};

/** Bullet 改写 — 输入（resumeBullets 为多行文本，每行一条要点） */
export type BulletRewriteInput = {
  jdText: string;
  resumeBullets: string;
  jobTitle?: string;
  company?: string;
};

export type BulletRewriteOutput = {
  items: BulletRewriteItem[];
};

/** Cover Letter — 输入 */
export type CoverLetterInput = {
  company: string;
  jobTitle: string;
  jdText: string;
  /** 用户背景摘要（可用简历提炼） */
  userBackgroundSummary: string;
  tone?: "formal" | "concise";
};

export type CoverLetterOutput = {
  opening: string;
  matchParagraph: string;
  interestParagraph: string;
  closing: string;
  /** 完整成稿（可含换行） */
  fullDraft: string;
};
