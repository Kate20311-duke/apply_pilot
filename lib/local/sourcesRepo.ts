import type { SourceRecord, SourceSyncStatus } from "./sourceTypes";

const STORAGE_KEY = "applypilot_sources_v1";

interface StoredShape {
  v: 1;
  sources: SourceRecord[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function seedSources(): SourceRecord[] {
  const t = nowIso();
  return [
    {
      id: "src-manual",
      name: "手动导入",
      kind: "manual",
      enabled: true,
      lastSyncStatus: "never",
      createdAt: t,
      updatedAt: t,
    },
    {
      id: "src-linkedin",
      name: "LinkedIn（占位）",
      kind: "linkedin",
      baseUrl: "https://www.linkedin.com/jobs/",
      enabled: false,
      lastSyncStatus: "never",
      createdAt: t,
      updatedAt: t,
    },
    {
      id: "src-greenhouse",
      name: "Greenhouse · 示例（Stripe）",
      kind: "greenhouse",
      /** 可再添加更多 boards.greenhouse.io/{token} 来源以扩大覆盖 */
      baseUrl: "https://boards.greenhouse.io/stripe",
      /** 定向：数据分析 / 数据科学 / 生物统计相关（API 拉全量后本地匹配，任一子串命中即可） */
      searchKeywords: ["analyst", "scientist", "biostat", "statistic", "data science", "machine learning"],
      keywordMatchMode: "any",
      enabled: true,
      lastSyncStatus: "never",
      createdAt: t,
      updatedAt: t,
    },
    {
      id: "src-official",
      name: "公司官网（占位）",
      kind: "official",
      enabled: false,
      lastSyncStatus: "never",
      createdAt: t,
      updatedAt: t,
    },
  ];
}

function migrateRow(row: Partial<SourceRecord>, index: number): SourceRecord {
  const t = nowIso();
  return {
    id: row.id ?? `src-${index}`,
    name: row.name ?? "未命名来源",
    kind: row.kind ?? "other",
    baseUrl: row.baseUrl,
    enabled: row.enabled !== false,
    lastSyncAt: row.lastSyncAt,
    lastSyncStatus: row.lastSyncStatus ?? "never",
    createdAt: row.createdAt ?? t,
    updatedAt: row.updatedAt ?? t,
    syncRunning: row.syncRunning,
    lastSyncStartedAt: row.lastSyncStartedAt,
    lastSyncFinishedAt: row.lastSyncFinishedAt,
    lastSyncError: row.lastSyncError,
    lastRunAdded: row.lastRunAdded,
    lastRunUpdated: row.lastRunUpdated,
    lastRunSkipped: row.lastRunSkipped,
    lastRunErrors: row.lastRunErrors,
    lastRunFilteredOut: row.lastRunFilteredOut,
    searchKeywords: Array.isArray(row.searchKeywords) ? row.searchKeywords : undefined,
    keywordMatchMode: row.keywordMatchMode === "any" ? "any" : row.keywordMatchMode === "all" ? "all" : undefined,
    syncMode: row.syncMode,
  };
}

export function loadSourcesFromStorage(): SourceRecord[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return seedSources();
  try {
    const data = JSON.parse(raw) as unknown;
    if (data && typeof data === "object" && "v" in data && "sources" in data) {
      const s = data as StoredShape;
      if (s.v === 1 && Array.isArray(s.sources) && s.sources.length > 0) {
        return s.sources.map((row, i) => migrateRow(row, i));
      }
    }
  } catch {
    /* fallthrough */
  }
  return seedSources();
}

export function saveSourcesToStorage(sources: SourceRecord[]): void {
  if (typeof window === "undefined") return;
  const payload: StoredShape = { v: 1, sources };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function createSourceId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return `src-${crypto.randomUUID().slice(0, 8)}`;
  return `src-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function defaultSyncStatusForDemo(fail: boolean): SourceSyncStatus {
  return fail ? "fail" : "ok";
}
