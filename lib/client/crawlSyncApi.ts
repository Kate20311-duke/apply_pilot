import type { JobRecord } from "@/lib/local/jobTypes";
import type { SourceRecord } from "@/lib/local/sourceTypes";
import type { CrawlSyncResponseBody } from "@/app/api/crawl/sync/route";

/** 开发调试用：改为 true 则强制走 mock adapter（需与请求一并传 forceMock） */
export const CRAWL_CLIENT_DEBUG_FORCE_MOCK = false;

export async function postCrawlSync(input: {
  jobs: JobRecord[];
  sources: SourceRecord[];
  syncSourceIds: string[];
  /** 附加覆盖，便于本地调试 */
  forceMock?: boolean;
}): Promise<CrawlSyncResponseBody> {
  const res = await fetch("/api/crawl/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jobs: input.jobs,
      sources: input.sources,
      syncSourceIds: input.syncSourceIds,
      forceMock: Boolean(input.forceMock || CRAWL_CLIENT_DEBUG_FORCE_MOCK),
    }),
  });

  const text = await res.text();
  let data: CrawlSyncResponseBody;
  try {
    data = JSON.parse(text) as CrawlSyncResponseBody;
  } catch {
    return { ok: false, jobs: input.jobs, sourceUpdates: [], error: text || res.statusText };
  }
  if (!res.ok) {
    return { ok: false, jobs: input.jobs, sourceUpdates: [], error: data.error ?? res.statusText };
  }
  return data;
}
