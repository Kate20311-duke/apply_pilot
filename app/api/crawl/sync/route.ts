import { NextResponse } from "next/server";
import type { JobRecord } from "@/lib/local/jobTypes";
import type { SourceRecord } from "@/lib/local/sourceTypes";
import { runBatchCrawlPipeline } from "@/lib/crawler/pipeline";
import type { SyncRunResult } from "@/lib/crawler/types";

export type CrawlSyncResponseBody = {
  ok: boolean;
  jobs: JobRecord[];
  sourceUpdates: Array<{ sourceId: string; patch: Partial<SourceRecord>; result: SyncRunResult }>;
  error?: string;
};

/**
 * 客户端上传当前 jobs + sources，服务端抓取后返回合并后的 jobs 与各来源 patch。
 * Mock：服务端环境变量 APPLYPILOT_CRAWL_USE_MOCK=true，或 body.forceMock=true。
 */
export async function POST(req: Request): Promise<NextResponse<CrawlSyncResponseBody>> {
  try {
    const body = (await req.json()) as {
      jobs?: JobRecord[];
      sources?: SourceRecord[];
      syncSourceIds?: string[];
      forceMock?: boolean;
    };
    const jobs = Array.isArray(body.jobs) ? body.jobs : [];
    const sources = Array.isArray(body.sources) ? body.sources : [];
    const syncSourceIds = Array.isArray(body.syncSourceIds) ? body.syncSourceIds : [];
    const forceMock =
      Boolean(body.forceMock) || (typeof process !== "undefined" && process.env.APPLYPILOT_CRAWL_USE_MOCK === "true");

    if (syncSourceIds.length === 0) {
      return NextResponse.json(
        { ok: false, jobs, sourceUpdates: [], error: "syncSourceIds 为空" },
        { status: 400 },
      );
    }

    const out = await runBatchCrawlPipeline({
      sourceIds: syncSourceIds,
      sources,
      jobs,
      forceMock,
    });

    return NextResponse.json(out);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json(
      { ok: false, jobs: [], sourceUpdates: [], error: msg },
      { status: 500 },
    );
  }
}
