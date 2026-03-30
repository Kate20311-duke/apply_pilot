import type { BulletRewriteOutput, CoverLetterOutput, JdParseOutput, ResumeMatchOutput } from "@/lib/ai/types";

const STORAGE_KEY = "applypilot_job_ai_cache_v1";

type Entry = {
  jdParse?: JdParseOutput;
  match?: ResumeMatchOutput;
  bulletRewrite?: BulletRewriteOutput;
  coverLetter?: CoverLetterOutput;
  /** 用户编辑中的 Bullet 草稿（每行一条） */
  bulletInputDraft?: string;
  /** Cover Letter 用的背景摘要草稿 */
  coverSummaryDraft?: string;
  updatedAt: string;
};

type Store = Record<string, Entry>;

function read(): Store {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw) as unknown;
    if (data && typeof data === "object") return data as Store;
  } catch {
    /* ignore */
  }
  return {};
}

function write(store: Store): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function loadJobAiCache(jobId: string): Entry | undefined {
  return read()[jobId];
}

export function saveJobAiCache(
  jobId: string,
  patch: Partial<
    Pick<Entry, "jdParse" | "match" | "bulletRewrite" | "coverLetter" | "bulletInputDraft" | "coverSummaryDraft">
  >,
): void {
  const store = read();
  const prev = store[jobId] ?? { updatedAt: new Date().toISOString() };
  store[jobId] = {
    ...prev,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  write(store);
}
