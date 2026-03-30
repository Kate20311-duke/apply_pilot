import type { JobCategory, JobPriority, JobStatus } from "@/lib/mock/jobs";

/**
 * 申请全流程状态（用户指定）。
 * 同步写入的岗位默认从「已收藏」开始；投递后在岗位详情或列表将阶段改为「已投递」等即可。
 */
export type ApplicationPhase =
  | "wishlist"
  | "toApply"
  | "applied"
  | "written"
  | "interview"
  | "finalRound"
  | "rejected"
  | "withdrawn"
  | "offer";

export interface JobDates {
  wishlistedAt?: string;
  appliedAt?: string;
  interviewAt?: string;
  rejectedAt?: string;
  offerAt?: string;
}

/** 岗位录入来源：抓取不得覆盖 manual / import；默认/undefined 的旧数据视为 manual */
export type JobOrigin = "manual" | "import" | "crawl";

/** 本地持久化的岗位记录（单一数据源） */
export interface JobRecord {
  id: string;
  title: string;
  company: string;
  location: string;
  source: string;
  channelLabel: string;
  priority: JobPriority;
  category: JobCategory;
  deadlineLabel: string;
  deadlineMeta?: string;
  /** 发布时间 YYYY-MM-DD */
  publishedAt?: string;
  matchPercent: number;
  matchLabel?: string;
  badge?: string;
  logoUrl?: string;
  channelIconUrl?: string;
  jdText?: string;
  phase: ApplicationPhase;
  dates: JobDates;
  archived?: boolean;
  /** 软删除：有值则视为已删除，可恢复 */
  deletedAt?: string;
  /** 关联来源管理中的来源 id */
  sourceId?: string;
  /** 岗位原始链接（不抓取，仅保存） */
  sourceUrl?: string;
  createdAt: string;
  updatedAt: string;
  /** AI 工作台「标记已优化」时间戳 */
  aiOptimizedAt?: string;
  /** Greenhouse 等来源的 stable id（字符串化） */
  externalId?: string;
  /** 无 externalId 时的归一化去重键 */
  dedupeKey?: string;
  /** 最近一次从来源拉取成功的时间 */
  fetchedAt?: string;
  /** 抓取解析状态 */
  crawlStatus?: string;
  origin?: JobOrigin;
  /** 本次同步中仍出现在列表则更新 */
  lastSeenAt?: string;
  /** 调试：轻量 JSON 截断，默认 pipeline 不写入 */
  rawSnapshot?: string;
  parseVersion?: string;
}

export const PHASE_OPTIONS: { value: ApplicationPhase; label: string }[] = [
  { value: "wishlist", label: "已收藏" },
  { value: "toApply", label: "待投递" },
  { value: "applied", label: "已投递" },
  { value: "written", label: "笔试/OA" },
  { value: "interview", label: "面试中" },
  { value: "finalRound", label: "终面" },
  { value: "rejected", label: "已拒绝" },
  { value: "withdrawn", label: "已放弃" },
  { value: "offer", label: "已录用" },
];

export function phaseLabel(p: ApplicationPhase): string {
  return PHASE_OPTIONS.find((x) => x.value === p)?.label ?? p;
}

/** 无 origin 的旧数据视为手工，抓取不得覆盖 */
export function isJobProtectedFromCrawl(j: JobRecord): boolean {
  return j.origin === "manual" || j.origin === "import" || j.origin === undefined;
}

/** 旧 mock 状态 → 新 phase */
export function legacyStatusToPhase(s: JobStatus): ApplicationPhase {
  switch (s) {
    case "wishlist":
      return "wishlist";
    case "toApply":
      return "toApply";
    case "applied":
      return "applied";
    case "interview":
      return "interview";
    case "offer":
      return "offer";
    default:
      return "toApply";
  }
}

/** 列表筛选/色块用的简化状态（兼容原表格 pill） */
export function phaseToListBucket(phase: ApplicationPhase): JobStatus {
  switch (phase) {
    case "wishlist":
      return "wishlist";
    case "toApply":
      return "toApply";
    case "applied":
    case "written":
      return "applied";
    case "interview":
    case "finalRound":
      return "interview";
    case "offer":
      return "offer";
    case "rejected":
    case "withdrawn":
      return "applied";
    default:
      return "applied";
  }
}
