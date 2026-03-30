import type { ApplicationPhase, JobRecord } from "./jobTypes";

const STORAGE_KEY = "applypilot_jobs_v1";

interface StoredShape {
  v: 1;
  jobs: JobRecord[];
}

function nowIso(): string {
  return new Date().toISOString();
}

/** 首次访问且无 localStorage：空列表，岗位来自 Greenhouse 同步或手动添加（不再注入 Stitch 演示行）。 */
function seedRecords(): JobRecord[] {
  return [];
}

function parseUnknown(raw: string): JobRecord[] | null {
  try {
    const data = JSON.parse(raw) as unknown;
    if (Array.isArray(data)) {
      const migrated = (data as Partial<JobRecord>[]).map((row, i) => migrateRow(row, i));
      return migrated;
    }
    if (data && typeof data === "object" && "v" in data && "jobs" in data) {
      const s = data as StoredShape;
      if (s.v === 1 && Array.isArray(s.jobs)) {
        return s.jobs.map((row, i) => migrateRow(row, i));
      }
    }
  } catch {
    return null;
  }
  return null;
}

function migrateRow(row: Partial<JobRecord>, index: number): JobRecord {
  const t = nowIso();
  const id = row.id ?? `legacy-${index}`;
  const phase = (row.phase as ApplicationPhase) ?? "toApply";
  return {
    id,
    title: row.title ?? "未命名岗位",
    company: row.company ?? "",
    location: row.location ?? "",
    source: row.source ?? "",
    channelLabel: row.channelLabel ?? `来自: ${row.source ?? "未知"}`,
    priority: row.priority ?? "medium",
    category: row.category ?? "other",
    deadlineLabel: row.deadlineLabel ?? "",
    deadlineMeta: row.deadlineMeta,
    publishedAt: row.publishedAt,
    matchPercent: row.matchPercent ?? 70,
    matchLabel: row.matchLabel,
    badge: row.badge,
    logoUrl: row.logoUrl,
    channelIconUrl: row.channelIconUrl,
    jdText: row.jdText,
    phase,
    dates: row.dates && typeof row.dates === "object" ? row.dates : {},
    archived: Boolean(row.archived),
    deletedAt: row.deletedAt,
    sourceId: row.sourceId,
    sourceUrl: row.sourceUrl,
    createdAt: row.createdAt ?? t,
    updatedAt: row.updatedAt ?? t,
    aiOptimizedAt: row.aiOptimizedAt,
    externalId: row.externalId,
    dedupeKey: row.dedupeKey,
    fetchedAt: row.fetchedAt,
    crawlStatus: row.crawlStatus,
    origin: row.origin,
    lastSeenAt: row.lastSeenAt,
    rawSnapshot: row.rawSnapshot,
    parseVersion: row.parseVersion,
  };
}

export function loadJobsFromStorage(): JobRecord[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return seedRecords();
  const parsed = parseUnknown(raw);
  if (parsed !== null) return parsed;
  return seedRecords();
}

export function saveJobsToStorage(jobs: JobRecord[]): void {
  if (typeof window === "undefined") return;
  const payload: StoredShape = { v: 1, jobs };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function createJobId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `job-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
