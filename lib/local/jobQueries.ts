import type { JobRecord } from "./jobTypes";

export function isDeleted(j: JobRecord): boolean {
  return Boolean(j.deletedAt);
}

/** 主列表「进行中」：未删除且未归档 */
export function inPrimaryInbox(j: JobRecord): boolean {
  return !j.deletedAt && !j.archived;
}

/** 仅归档（未删除） */
export function inArchivedOnly(j: JobRecord): boolean {
  return !j.deletedAt && Boolean(j.archived);
}

/** 回收站 */
export function inTrash(j: JobRecord): boolean {
  return Boolean(j.deletedAt);
}

/** Dashboard / Analytics / Tracking 统计：排除已删与归档 */
export function isActivePipeline(j: JobRecord): boolean {
  return !j.deletedAt && !j.archived;
}

export function countJobsForSourceId(jobs: JobRecord[], sourceId: string): number {
  return jobs.filter((j) => j.sourceId === sourceId && !j.deletedAt).length;
}
