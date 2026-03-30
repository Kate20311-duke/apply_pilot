import type { JobRecord } from "@/lib/local/jobTypes";
import { isJobProtectedFromCrawl } from "@/lib/local/jobTypes";
import type { NormalizedCrawlJob } from "./types";

/** 生成可解释的 dedupeKey：company + title + location + sourceUrl（均归一化） */
export function computeDedupeKey(n: NormalizedCrawlJob, sourceId: string): string {
  const norm = (x: string) =>
    x
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .slice(0, 200);
  const a = [sourceId, norm(n.company), norm(n.title), norm(n.location), norm(n.sourceUrl)].join("|");
  let h = 2166136261;
  for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a.charCodeAt(i), 16777619);
  return `gh:${(h >>> 0).toString(36)}`;
}

/**
 * 主去重：sourceId + externalId；否则 dedupeKey。
 * 仅匹配 origin===crawl 且非保护岗位。
 */
export function findCrawlUpsertIndex(
  jobs: JobRecord[],
  sourceId: string,
  externalId: string,
  dedupeKey: string,
): number {
  return jobs.findIndex((j) => {
    if (j.deletedAt) return false;
    if (j.sourceId !== sourceId) return false;
    if (isJobProtectedFromCrawl(j)) return false;
    if (j.origin !== "crawl") return false;
    if (externalId && j.externalId === externalId) return true;
    if (dedupeKey && j.dedupeKey === dedupeKey) return true;
    return false;
  });
}

export function crawlFieldsUnchanged(job: JobRecord, n: NormalizedCrawlJob): boolean {
  return (
    job.title === n.title &&
    job.company === n.company &&
    job.location === n.location &&
    (job.sourceUrl ?? "") === (n.sourceUrl ?? "") &&
    (job.jdText ?? "") === (n.jdText ?? "") &&
    (job.publishedAt ?? "") === (n.publishedAt?.trim() ?? "")
  );
}
