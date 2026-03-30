import type { SourceRecord } from "@/lib/local/sourceTypes";
import { computeDedupeKey as defaultDedupeKey } from "../dedupe";
import type { CrawlJobDetailRaw, CrawlJobListItemRaw, NormalizedCrawlJob, SourceAdapterContext } from "../types";
import type { SourceAdapter } from "./base";

const MOCK_FLAG = "__mock";

/**
 * 本地 / 无网 fallback：不访问外部站点。
 * 环境变量 APPLYPILOT_CRAWL_USE_MOCK=true 或请求 forceMock 时使用。
 */
export const mockBoardAdapter: SourceAdapter = {
  id: "mock-board-v1",

  supports(_s: SourceRecord): boolean {
    void _s;
    return true;
  },

  async fetchJobList(ctx: SourceAdapterContext): Promise<CrawlJobListItemRaw[]> {
    const company = ctx.source.name || "演示公司";
    return [
      {
        [MOCK_FLAG]: true,
        externalId: "mock-1",
        title: "高级软件工程师（Mock）",
        company,
        location: "上海",
        sourceUrl: `https://example.com/jobs/mock-1`,
        jdText: "这是一条 Mock 职位描述，用于离线验证 pipeline。",
      },
      {
        [MOCK_FLAG]: true,
        externalId: "mock-2",
        title: "产品经理（Mock）",
        company,
        location: "远程",
        sourceUrl: `https://example.com/jobs/mock-2`,
        jdText: "Mock 产品岗位。",
      },
    ];
  },

  async fetchJobDetail(): Promise<CrawlJobDetailRaw | null> {
    return null;
  },

  normalizeJob(raw: CrawlJobListItemRaw | CrawlJobDetailRaw): NormalizedCrawlJob {
    const r = raw as Record<string, unknown>;
    return {
      externalId: String(r.externalId ?? "mock"),
      title: String(r.title ?? "岗位"),
      company: String(r.company ?? "—"),
      location: String(r.location ?? "—"),
      sourceUrl: String(r.sourceUrl ?? ""),
      jdText: String(r.jdText ?? ""),
    };
  },

  computeDedupeKey(n: NormalizedCrawlJob, sourceId: string): string {
    return defaultDedupeKey(n, sourceId);
  },
};
