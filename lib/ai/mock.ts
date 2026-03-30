import type {
  BulletRewriteInput,
  BulletRewriteOutput,
  CoverLetterInput,
  CoverLetterOutput,
  JdParseInput,
  JdParseOutput,
  ResumeMatchInput,
  ResumeMatchOutput,
} from "./types";

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function mockJdParse(input: JdParseInput): JdParseOutput {
  const text = `${input.jobTitle}\n${input.company}\n${input.jdText}`;
  const seed = hashSeed(text);
  const lines = input.jdText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const core =
    lines.length >= 2
      ? lines.slice(0, Math.min(5, lines.length))
      : [
          `负责${input.jobTitle}相关方向的产品/业务推进与迭代。`,
          "与研发、设计、运营等角色协作，保障交付与质量。",
          "基于数据与用户反馈持续优化体验与指标。",
        ];
  const kwFromJd = input.jdText.match(/[\u4e00-\u9fa5a-zA-Z]{2,20}/g) ?? [];
  const keywords = Array.from(new Set(kwFromJd)).slice(0, 8);
  if (keywords.length < 4) {
    keywords.push("需求分析", "跨团队沟通", "数据驱动", "用户体验");
  }
  return {
    coreResponsibilities: core.slice(0, 5),
    requiredSkills: ["岗位核心技能（示例）", "沟通协作", "逻辑思维", "执行力"].slice(0, 3 + (seed % 2)),
    preferredSkills: ["相关行业经验", "英语读写", "敏捷实践"].slice(0, 2 + (seed % 2)),
    keywords: keywords.slice(0, 10),
    summary: `${input.company} 正在招聘「${input.jobTitle}」。` +
      (input.jdText.trim()
        ? "以下从 JD 归纳：关注交付质量、协作与业务结果；请结合左侧职责与关键词优化简历表述。"
        : "当前 JD 文本较空，建议补充完整 JD 后重新解析以获得更准确结构。"),
  };
}

export function mockResumeMatch(input: ResumeMatchInput): ResumeMatchOutput {
  const jd = input.jdText.trim();
  const resume = input.resumeText.trim();
  const seed = hashSeed(jd + resume);
  const baseFit = jd && resume ? 58 + (seed % 35) : 20 + (seed % 25);
  return {
    strengths: resume
      ? [
          "简历中已呈现可验证的项目与职责描述",
          "与 JD 中的部分软性能力（沟通、协作）存在对齐空间",
        ]
      : ["（未检测到简历正文，请先填写「我的简历」）"],
    missingKeywords: jd
      ? ["从 JD 抽取的关键词未在简历中显式覆盖（示例）", "可将 JD 高频词补充到对应项目下"]
      : ["请先粘贴 JD 文本以便比对关键词"],
    experienceGaps: jd && resume ? ["缺少与 JD 强相关的量化结果（示例）", "对行业/业务域的表述可更聚焦"] : ["信息不足，无法判断经验缺口"],
    emphasizeExperiences: [
      "与目标岗位最接近的 1-2 段经历（项目背景 → 职责 → 结果）",
      "用 STAR 简短补全关键指标",
    ],
    fitScore: Math.min(100, Math.max(0, baseFit)),
    riskNotes: [
      ...(resume.length < 80 ? ["简历过短，可能影响匹配判断"] : []),
      "本结果为本地 Mock，用于联调界面；接入真实模型后将以模型输出为准。",
    ],
  };
}

export function mockBulletRewrite(input: BulletRewriteInput): BulletRewriteOutput {
  const lines = input.resumeBullets
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const jdKw = input.jdText.match(/[\u4e00-\u9fa5a-zA-Z]{2,12}/g) ?? [];
  const kwSample = Array.from(new Set(jdKw)).slice(0, 4);
  if (kwSample.length === 0) kwSample.push("岗位匹配", "业务理解", "协作推进");

  const items = lines.map((originalBullet, i) => ({
    originalBullet,
    refinedBullet: `${originalBullet.replace(/。?$/, "")}，并在${input.company || "目标业务"}场景下形成可验证交付（示例强化 ${i + 1}）。`,
    reason: "Mock：补充结果导向与场景词，便于与 JD 中的岗位要求形成显性对应。",
    relatedKeywords: kwSample.slice(0, 2 + (i % 2)),
  }));
  if (items.length === 0) {
    return {
      items: [
        {
          originalBullet: "（未填写 Bullet）",
          refinedBullet: "请在上文「Bullet 输入」中每行一条要点后重新生成。",
          reason: "无输入时不调用模型；此为占位说明。",
          relatedKeywords: ["待填写"],
        },
      ],
    };
  }
  return { items };
}

export function mockCoverLetter(input: CoverLetterInput): CoverLetterOutput {
  const c = input.company || "贵公司";
  const t = input.jobTitle || "该岗位";
  const opening = `尊敬的招聘负责人：您好！我希望应聘${c}的「${t}」一职。`;
  const matchParagraph =
    (input.userBackgroundSummary.trim()
      ? `我的经历与背景摘要如下：${input.userBackgroundSummary.trim().slice(0, 200)}${input.userBackgroundSummary.length > 200 ? "…" : ""} 与贵司 JD 中强调的责任交付与协作要求高度契合。`
      : "基于您发布的岗位描述，我在相关领域积累了可迁移的方法论与落地经验，愿意在贵司业务场景中持续创造价值。") +
    (input.jdText.trim() ? " 我特别关注到 JD 中对结果导向与跨团队推进的强调，这与我的过往工作方式一致。" : "");
  const interestParagraph = `我对${c}的发展方向与「${t}」所能承担的业务价值非常感兴趣，希望能有机会进一步沟通我如何融入团队并尽快产生贡献。`;
  const closing = "感谢您在百忙之中审阅我的申请，期待您的回复。此致敬礼！";
  const fullDraft = [opening, "", matchParagraph, "", interestParagraph, "", closing].join("\n");
  return {
    opening,
    matchParagraph,
    interestParagraph,
    closing,
    fullDraft,
  };
}
