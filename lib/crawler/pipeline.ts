/**
 * 单源抓取主链路：list → normalize → 去重 upsert → 计数。
 * TODO：scheduled sync 复用本入口；多源并发时在此加队列/锁。
 */

import type { ApplicationPhase } from "@/lib/local/jobTypes";
import type { JobRecord } from "@/lib/local/jobTypes";
import type { SourceRecord } from "@/lib/local/sourceTypes";
import { createJobId } from "@/lib/local/jobsRepo";
import { crawlFieldsUnchanged, findCrawlUpsertIndex } from "./dedupe";
import { filterNormalizedForSource } from "./keywordMatch";
import type { SourceAdapter } from "./adapters/base";
import { resolveAdapterOrThrow, tryResolveAdapter } from "./registry";
import { sleep } from "./utils/rateLimit";
import type {
  CrawlJobListItemRaw,
  CrawlPipelineResponse,
  NormalizedCrawlJob,
  SourceAdapterContext,
  SyncRunResult,
} from "./types";

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyResult(sourceId: string, adapterId: string): SyncRunResult {
  return {
    ok: true,
    sourceId,
    added: 0,
    updated: 0,
    skipped: 0,
    errors: 0,
    filteredOut: 0,
    adapterId,
  };
}

function mergeWishlistDates(phase: ApplicationPhase): JobRecord["dates"] {
  if (phase === "wishlist") return { wishlistedAt: todayStr() };
  return {};
}

export function mergeNormalizedIntoJobs(
  jobs: JobRecord[],
  normalized: NormalizedCrawlJob[],
  source: SourceRecord,
  adapter: SourceAdapter,
  nowIso: () => string,
  result: SyncRunResult,
): JobRecord[] {
  const next = [...jobs];
  const t = nowIso();
  const parseVersion = adapter.id;

  for (const n of normalized) {
    try {
      const dedupeKey = adapter.computeDedupeKey(n, source.id);
      const idx = findCrawlUpsertIndex(next, source.id, n.externalId, dedupeKey);

      if (idx === -1) {
        const phase: ApplicationPhase = "wishlist";
        const deadline = n.publishedAt?.trim() || "待定";
        const rec: JobRecord = {
          id: createJobId(),
          title: n.title,
          company: n.company,
          location: n.location,
          source: source.name,
          channelLabel: `来自: ${source.name}`,
          priority: "medium",
          category: "other",
          deadlineLabel: deadline,
          publishedAt: n.publishedAt?.trim() || undefined,
          matchPercent: 72,
          phase,
          dates: mergeWishlistDates(phase),
          archived: false,
          deletedAt: undefined,
          sourceId: source.id,
          sourceUrl: n.sourceUrl || undefined,
          jdText: n.jdText || undefined,
          createdAt: t,
          updatedAt: t,
          origin: "crawl",
          externalId: n.externalId,
          dedupeKey,
          fetchedAt: t,
          lastSeenAt: t,
          crawlStatus: "ok",
          parseVersion,
          badge: "新同步",
        };
        next.push(rec);
        result.added += 1;
      } else {
        const j = next[idx];
        if (crawlFieldsUnchanged(j, n)) {
          next[idx] = { ...j, lastSeenAt: t, fetchedAt: t, updatedAt: t };
          result.skipped += 1;
        } else {
          const deadline = n.publishedAt?.trim() || j.deadlineLabel;
          next[idx] = {
            ...j,
            title: n.title,
            company: n.company,
            location: n.location,
            deadlineLabel: deadline,
            publishedAt: n.publishedAt?.trim() || j.publishedAt,
            sourceUrl: n.sourceUrl || undefined,
            jdText: n.jdText || undefined,
            externalId: n.externalId,
            dedupeKey,
            fetchedAt: t,
            lastSeenAt: t,
            crawlStatus: "ok",
            parseVersion,
            updatedAt: t,
          };
          result.updated += 1;
        }
      }
    } catch {
      result.errors += 1;
    }
  }

  return next;
}

export async function runCrawlPipeline(input: {
  source: SourceRecord;
  jobs: JobRecord[];
  forceMock?: boolean;
}): Promise<CrawlPipelineResponse> {
  const nowIso = () => new Date().toISOString();
  const started = nowIso();

  let adapter: SourceAdapter;
  try {
    adapter = resolveAdapterOrThrow(input.source, { forceMock: input.forceMock });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      ok: false,
      jobs: input.jobs,
      result: {
        ok: false,
        sourceId: input.source.id,
        added: 0,
        updated: 0,
        skipped: 0,
        errors: 1,
        filteredOut: 0,
        errorSummary: msg,
        adapterId: "none",
      },
      sourcePatch: {
        lastSyncStartedAt: started,
        lastSyncFinishedAt: nowIso(),
        lastSyncStatus: "fail",
        lastSyncAt: nowIso(),
        lastSyncError: msg,
        lastRunAdded: 0,
        lastRunUpdated: 0,
        lastRunSkipped: 0,
        lastRunErrors: 1,
        lastRunFilteredOut: 0,
        syncRunning: false,
      },
      error: msg,
    };
  }

  const ctx: SourceAdapterContext = {
    source: input.source,
    fetch,
    nowIso,
  };

  const result = emptyResult(input.source.id, adapter.id);

  let list: CrawlJobListItemRaw[];
  try {
    list = await adapter.fetchJobList(ctx);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    result.ok = false;
    result.errors = 1;
    result.errorSummary = msg;
    return {
      ok: false,
      jobs: input.jobs,
      result,
      sourcePatch: {
        lastSyncStartedAt: started,
        lastSyncFinishedAt: nowIso(),
        lastSyncStatus: "fail",
        lastSyncAt: nowIso(),
        lastSyncError: msg,
        lastRunAdded: 0,
        lastRunUpdated: 0,
        lastRunSkipped: 0,
        lastRunErrors: 1,
        lastRunFilteredOut: 0,
        syncRunning: false,
      },
      error: msg,
    };
  }

  await sleep(400);

  const normalized: NormalizedCrawlJob[] = [];
  for (const item of list) {
    try {
      const detail = await adapter.fetchJobDetail(ctx, item);
      const raw = detail ?? item;
      normalized.push(adapter.normalizeJob(raw));
    } catch {
      result.errors += 1;
    }
  }

  const { kept, filteredOut } = filterNormalizedForSource(normalized, input.source);
  result.filteredOut = filteredOut;

  const merged = mergeNormalizedIntoJobs(input.jobs, kept, input.source, adapter, nowIso, result);
  const finished = nowIso();

  /** 列表拉取成功即视为一次有效同步；单条解析失败只记入 errors */
  result.ok = true;

  return {
    ok: true,
    jobs: merged,
    result,
    sourcePatch: {
      lastSyncStartedAt: started,
      lastSyncFinishedAt: finished,
      lastSyncAt: finished,
      lastSyncStatus: "ok",
      lastSyncError: result.errors > 0 ? `部分岗位未写入（${result.errors} 条异常）` : undefined,
      lastRunAdded: result.added,
      lastRunUpdated: result.updated,
      lastRunSkipped: result.skipped,
      lastRunErrors: result.errors,
      lastRunFilteredOut: filteredOut,
      syncRunning: false,
    },
  };
}

/** 多源顺序同步；不支持的来源跳过（不抛错）。 */
export async function runBatchCrawlPipeline(input: {
  sourceIds: string[];
  sources: SourceRecord[];
  jobs: JobRecord[];
  forceMock?: boolean;
}): Promise<{
  ok: boolean;
  jobs: JobRecord[];
  sourceUpdates: Array<{ sourceId: string; patch: Partial<SourceRecord>; result: SyncRunResult }>;
  error?: string;
}> {
  let jobs = input.jobs;
  const sourceUpdates: Array<{ sourceId: string; patch: Partial<SourceRecord>; result: SyncRunResult }> = [];
  let ok = true;

  for (const sid of input.sourceIds) {
    const source = input.sources.find((s) => s.id === sid);
    if (!source || !source.enabled) continue;

    const adapter = tryResolveAdapter(source, { forceMock: input.forceMock });
    if (!adapter) continue;

    const out = await runCrawlPipeline({ source, jobs, forceMock: input.forceMock });
    jobs = out.jobs;
    sourceUpdates.push({
      sourceId: sid,
      patch: out.sourcePatch,
      result: out.result,
    });
    if (!out.ok) {
      ok = false;
    }
    await sleep(250);
  }

  return { ok, jobs, sourceUpdates };
}
