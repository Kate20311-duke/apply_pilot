import {
  buildBulletRewriteSystemPrompt,
  buildBulletRewriteUserPayload,
  buildCoverLetterSystemPrompt,
  buildCoverLetterUserPayload,
  buildJdParseSystemPrompt,
  buildJdParseUserPayload,
  buildResumeMatchSystemPrompt,
  buildResumeMatchUserPayload,
} from "./prompts";
import { mockBulletRewrite, mockCoverLetter, mockJdParse, mockResumeMatch } from "./mock";
import type {
  AiResult,
  BulletRewriteInput,
  BulletRewriteOutput,
  BulletRewriteItem,
  CoverLetterInput,
  CoverLetterOutput,
  JdParseInput,
  JdParseOutput,
  ResumeMatchInput,
  ResumeMatchOutput,
} from "./types";

function isMockMode(): boolean {
  const v = process.env.APPLYPILOT_AI_USE_MOCK;
  if (v === "0" || v === "false") return false;
  return true;
}

function getOpenAiKey(): string | undefined {
  return process.env.OPENAI_API_KEY?.trim() || undefined;
}

function getModel(): string {
  return process.env.APPLYPILOT_AI_MODEL?.trim() || "gpt-4o-mini";
}

type JsonShape = Record<string, unknown>;

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string").map((s) => s.trim()).filter(Boolean);
}

function asNumber(v: unknown, fallback: number): number {
  if (typeof v === "number" && !Number.isNaN(v)) return Math.min(100, Math.max(0, v));
  if (typeof v === "string" && v.trim()) {
    const n = Number(v);
    if (!Number.isNaN(n)) return Math.min(100, Math.max(0, n));
  }
  return fallback;
}

function parseJdJson(raw: JsonShape): JdParseOutput {
  return {
    coreResponsibilities: asStringArray(raw.coreResponsibilities),
    requiredSkills: asStringArray(raw.requiredSkills),
    preferredSkills: asStringArray(raw.preferredSkills),
    keywords: asStringArray(raw.keywords),
    summary: typeof raw.summary === "string" ? raw.summary : "",
  };
}

function parseMatchJson(raw: JsonShape): ResumeMatchOutput {
  return {
    strengths: asStringArray(raw.strengths),
    missingKeywords: asStringArray(raw.missingKeywords),
    experienceGaps: asStringArray(raw.experienceGaps),
    emphasizeExperiences: asStringArray(raw.emphasizeExperiences),
    fitScore: asNumber(raw.fitScore, 0),
    riskNotes: asStringArray(raw.riskNotes),
  };
}

function asBulletItem(v: unknown): BulletRewriteItem | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const originalBullet = typeof o.originalBullet === "string" ? o.originalBullet.trim() : "";
  const refinedBullet = typeof o.refinedBullet === "string" ? o.refinedBullet.trim() : "";
  if (!originalBullet || !refinedBullet) return null;
  return {
    originalBullet,
    refinedBullet,
    reason: typeof o.reason === "string" ? o.reason.trim() : "",
    relatedKeywords: asStringArray(o.relatedKeywords),
  };
}

function parseBulletJson(raw: JsonShape): BulletRewriteOutput {
  const itemsRaw = raw.items;
  if (!Array.isArray(itemsRaw)) return { items: [] };
  const items = itemsRaw.map(asBulletItem).filter((x): x is BulletRewriteItem => x != null);
  return { items };
}

function parseCoverLetterJson(raw: JsonShape): CoverLetterOutput {
  const opening = typeof raw.opening === "string" ? raw.opening : "";
  const matchParagraph = typeof raw.matchParagraph === "string" ? raw.matchParagraph : "";
  const interestParagraph = typeof raw.interestParagraph === "string" ? raw.interestParagraph : "";
  const closing = typeof raw.closing === "string" ? raw.closing : "";
  const fullDraft = typeof raw.fullDraft === "string" ? raw.fullDraft : [opening, matchParagraph, interestParagraph, closing].join("\n\n");
  return { opening, matchParagraph, interestParagraph, closing, fullDraft };
}

async function callOpenAiJson(system: string, user: string): Promise<JsonShape> {
  const key = getOpenAiKey();
  if (!key) throw new Error("未配置 OPENAI_API_KEY");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: getModel(),
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`OpenAI HTTP ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("OpenAI 返回空内容");
  const parsed = JSON.parse(content) as JsonShape;
  return parsed;
}

export async function parseJdStructured(input: JdParseInput): Promise<AiResult<JdParseOutput>> {
  if (isMockMode() || !getOpenAiKey()) {
    return { ok: true, mode: "mock", data: mockJdParse(input) };
  }
  try {
    const raw = await callOpenAiJson(buildJdParseSystemPrompt(), buildJdParseUserPayload(input));
    return { ok: true, mode: "live", data: parseJdJson(raw) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "未知错误";
    return { ok: false, mode: "live", error: msg };
  }
}

export async function matchResumeStructured(input: ResumeMatchInput): Promise<AiResult<ResumeMatchOutput>> {
  if (isMockMode() || !getOpenAiKey()) {
    return { ok: true, mode: "mock", data: mockResumeMatch(input) };
  }
  try {
    const raw = await callOpenAiJson(buildResumeMatchSystemPrompt(), buildResumeMatchUserPayload(input));
    return { ok: true, mode: "live", data: parseMatchJson(raw) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "未知错误";
    return { ok: false, mode: "live", error: msg };
  }
}

export async function rewriteBulletsStructured(input: BulletRewriteInput): Promise<AiResult<BulletRewriteOutput>> {
  if (isMockMode() || !getOpenAiKey()) {
    return { ok: true, mode: "mock", data: mockBulletRewrite(input) };
  }
  try {
    const raw = await callOpenAiJson(buildBulletRewriteSystemPrompt(), buildBulletRewriteUserPayload(input));
    const parsed = parseBulletJson(raw);
    if (parsed.items.length === 0) {
      return { ok: true, mode: "live", data: mockBulletRewrite(input) };
    }
    return { ok: true, mode: "live", data: parsed };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "未知错误";
    return { ok: false, mode: "live", error: msg };
  }
}

export async function draftCoverLetterStructured(input: CoverLetterInput): Promise<AiResult<CoverLetterOutput>> {
  if (isMockMode() || !getOpenAiKey()) {
    return { ok: true, mode: "mock", data: mockCoverLetter(input) };
  }
  try {
    const raw = await callOpenAiJson(buildCoverLetterSystemPrompt(), buildCoverLetterUserPayload(input));
    return { ok: true, mode: "live", data: parseCoverLetterJson(raw) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "未知错误";
    return { ok: false, mode: "live", error: msg };
  }
}
