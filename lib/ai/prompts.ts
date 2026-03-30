import type { BulletRewriteInput, CoverLetterInput, JdParseInput, ResumeMatchInput } from "./types";

export function buildJdParseSystemPrompt(): string {
  return [
    "你是招聘与职业顾问助手，负责从岗位描述（JD）中提取结构化信息。",
    "只根据用户提供的 JD 文本推断，不要编造不存在的公司信息。",
    "输出必须是合法 JSON 对象，键名固定为：",
    "coreResponsibilities (string[]), requiredSkills (string[]), preferredSkills (string[]), keywords (string[]), summary (string)。",
    "summary 用 2-4 句中文概括岗位核心要求。",
    "若某类信息在 JD 中缺失，对应数组可为空，summary 仍尽量基于已有内容。",
  ].join("\n");
}

export function buildJdParseUserPayload(input: JdParseInput): string {
  return [
    `岗位名称：${input.jobTitle}`,
    `公司：${input.company}`,
    "JD 文本：",
    input.jdText.trim() || "（空）",
  ].join("\n");
}

export function buildResumeMatchSystemPrompt(): string {
  return [
    "你是职业顾问，对比「岗位 JD」与「候选人简历文本」，给出结构化匹配分析。",
    "输出必须是合法 JSON 对象，键名固定为：",
    "strengths (string[]), missingKeywords (string[]), experienceGaps (string[]), emphasizeExperiences (string[]), fitScore (number 0-100), riskNotes (string[])。",
    "strengths：与 JD 对齐的优势点；missingKeywords：JD 强调但简历未体现或不足的要点；",
    "experienceGaps：经验/能力缺口简述；emphasizeExperiences：建议在简历中突出的经历方向；",
    "riskNotes：风险或需澄清处。全部使用中文短句，避免空泛套话。",
  ].join("\n");
}

export function buildResumeMatchUserPayload(input: ResumeMatchInput): string {
  const head = [
    input.jobTitle ? `岗位名称：${input.jobTitle}` : null,
    input.company ? `公司：${input.company}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  return [
    head,
    "【JD】",
    input.jdText.trim() || "（空）",
    "【简历】",
    input.resumeText.trim() || "（空）",
  ].join("\n\n");
}

export function buildBulletRewriteSystemPrompt(): string {
  return [
    "你是中文简历顾问，根据「岗位 JD」把候选人给的简历要点（bullet）改写得更有冲击力且更贴合 JD。",
    "输出必须是合法 JSON 对象，只有一个键 items，值为数组。",
    "数组中每个元素对象键名固定：originalBullet (string), refinedBullet (string), reason (string), relatedKeywords (string[])。",
    "originalBullet 必须与用户提供的对应条目一致（原样回传）；refinedBullet 为中文改写后的单条要点（可加量化占位但勿编造具体数字除非用户原文已有）；",
    "reason 简短说明为何这样改、对齐了 JD 哪类要求；relatedKeywords 从 JD 抽取的 2-5 个对齐词。",
    "若用户某条 bullet 为空行则跳过；输出 items 顺序与用户非空行顺序一致。",
  ].join("\n");
}

export function buildBulletRewriteUserPayload(input: BulletRewriteInput): string {
  const head = [
    input.jobTitle ? `岗位：${input.jobTitle}` : null,
    input.company ? `公司：${input.company}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  const bullets = input.resumeBullets
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return [
    head,
    "【JD】",
    input.jdText.trim() || "（空）",
    "【简历 Bullet，每行一条】",
    bullets.length ? bullets.map((b, i) => `${i + 1}. ${b}`).join("\n") : "（空）",
  ].join("\n\n");
}

export function buildCoverLetterSystemPrompt(): string {
  return [
    "你是中文求职信撰写助手，根据公司、岗位、JD 与候选人背景摘要，写结构化的求职信素材。",
    "语气专业、真诚，不编造候选人未提及的经历与数据。",
    "输出必须是合法 JSON 对象，键名固定为：",
    "opening (string), matchParagraph (string), interestParagraph (string), closing (string), fullDraft (string)。",
    "opening：称呼与开篇 1-2 句；matchParagraph：与岗位匹配度；interestParagraph：动机与能带来的价值；closing：感谢与落款前两句；",
    "fullDraft：将以上四段按中文求职信习惯串联成完整正文（段间用换行），无需邮件主题行。",
  ].join("\n");
}

export function buildCoverLetterUserPayload(input: CoverLetterInput): string {
  const tone = input.tone === "concise" ? "篇幅尽量简洁。" : "语气正式稳重。";
  return [
    `公司：${input.company}`,
    `岗位：${input.jobTitle}`,
    tone,
    "【JD】",
    input.jdText.trim() || "（空）",
    "【候选人背景摘要】",
    input.userBackgroundSummary.trim() || "（空）",
  ].join("\n\n");
}
