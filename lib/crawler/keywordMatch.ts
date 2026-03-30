/**
 * API 拉全量职位后的本地关键字过滤（非 HTML 爬虫）。
 * 投递后在岗位详情将 phase 改为已投递等即可，无需在此处理。
 */

import type { KeywordMatchMode, SourceRecord } from "@/lib/local/sourceTypes";
import type { NormalizedCrawlJob } from "./types";

/** 逗号、中文逗号、空白分隔 */
export function parseKeywordInput(raw: string): string[] {
  return raw
    .split(/[,，\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function blob(n: NormalizedCrawlJob): string {
  return [n.title, n.company, n.location, n.jdText, n.sourceUrl].join(" ").toLowerCase();
}

export function normalizedCrawlJobMatches(
  n: NormalizedCrawlJob,
  keywords: string[],
  mode: KeywordMatchMode,
): boolean {
  if (keywords.length === 0) return true;
  const hay = blob(n);
  const parts = keywords.map((k) => k.toLowerCase());
  if (mode === "any") {
    return parts.some((k) => hay.includes(k));
  }
  return parts.every((k) => hay.includes(k));
}

export function filterNormalizedForSource(
  normalized: NormalizedCrawlJob[],
  source: SourceRecord,
): { kept: NormalizedCrawlJob[]; filteredOut: number } {
  const keywords = source.searchKeywords ?? [];
  const mode: KeywordMatchMode = source.keywordMatchMode ?? "all";
  if (keywords.length === 0) {
    return { kept: normalized, filteredOut: 0 };
  }
  const kept: NormalizedCrawlJob[] = [];
  let filteredOut = 0;
  for (const n of normalized) {
    if (normalizedCrawlJobMatches(n, keywords, mode)) {
      kept.push(n);
    } else {
      filteredOut += 1;
    }
  }
  return { kept, filteredOut };
}
