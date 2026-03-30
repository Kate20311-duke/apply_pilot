import type { JobRecord } from "@/lib/local/jobTypes";
import type { SourceRecord } from "@/lib/local/sourceTypes";

/** Greenhouse / mock 原始列表项（adapter 内部结构） */
export type CrawlJobListItemRaw = Record<string, unknown>;

export type CrawlJobDetailRaw = Record<string, unknown>;

/** 标准化后、可合并入 JobRecord 的核心字段 */
export type NormalizedCrawlJob = {
  externalId: string;
  title: string;
  company: string;
  location: string;
  sourceUrl: string;
  jdText: string;
  /** ISO 或展示用 deadline */
  publishedAt?: string;
};

export type SyncRunResult = {
  ok: boolean;
  sourceId: string;
  added: number;
  updated: number;
  skipped: number;
  errors: number;
  /** 有关键字时，未命中而未写入/更新的条数 */
  filteredOut?: number;
  errorSummary?: string;
  adapterId: string;
};

export type CrawlPipelineResponse = {
  ok: boolean;
  jobs: JobRecord[];
  result: SyncRunResult;
  sourcePatch: Partial<SourceRecord>;
  error?: string;
};

export type SourceAdapterContext = {
  source: SourceRecord;
  fetch: typeof fetch;
  nowIso: () => string;
};
