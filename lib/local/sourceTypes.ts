export type SourceKind = "linkedin" | "official" | "greenhouse" | "manual" | "other";

/** 定向关键字：全部命中（AND）或任一命中（OR） */
export type KeywordMatchMode = "all" | "any";

/** 本地「同步」仅为占位：记录上次点击同步的时间与结果 */
export type SourceSyncStatus = "never" | "ok" | "fail" | "skipped";

export interface SourceRecord {
  id: string;
  name: string;
  kind: SourceKind;
  /** 渠道主页或列表页，非单个岗位链接 */
  baseUrl?: string;
  /**
   * 同步后本地匹配用关键字（从 API 拉全量再过滤）。
   * 空或未设置 = 不过滤，与旧行为一致。
   */
  searchKeywords?: string[];
  /** 默认 all */
  keywordMatchMode?: KeywordMatchMode;
  enabled: boolean;
  lastSyncAt?: string;
  lastSyncStatus: SourceSyncStatus;
  createdAt: string;
  updatedAt: string;
  syncRunning?: boolean;
  lastSyncStartedAt?: string;
  lastSyncFinishedAt?: string;
  lastSyncError?: string;
  lastRunAdded?: number;
  lastRunUpdated?: number;
  lastRunSkipped?: number;
  lastRunErrors?: number;
  /** 上次同步中被关键字过滤掉的职位条数（未写入岗位表） */
  lastRunFilteredOut?: number;
  /** 预留：manual | scheduled */
  syncMode?: "manual" | "scheduled";
}

export const SOURCE_KIND_OPTIONS: { value: SourceKind; label: string }[] = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "official", label: "官网/招聘页" },
  { value: "greenhouse", label: "Greenhouse" },
  { value: "manual", label: "手动导入" },
  { value: "other", label: "其他" },
];
