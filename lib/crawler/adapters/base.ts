import type { SourceRecord } from "@/lib/local/sourceTypes";
import type { CrawlJobDetailRaw, CrawlJobListItemRaw, NormalizedCrawlJob, SourceAdapterContext } from "../types";

export type SourceAdapter = {
  readonly id: string;
  supports(source: SourceRecord): boolean;
  fetchJobList(ctx: SourceAdapterContext): Promise<CrawlJobListItemRaw[]>;
  fetchJobDetail(ctx: SourceAdapterContext, item: CrawlJobListItemRaw): Promise<CrawlJobDetailRaw | null>;
  normalizeJob(raw: CrawlJobListItemRaw | CrawlJobDetailRaw): NormalizedCrawlJob;
  computeDedupeKey(n: NormalizedCrawlJob, sourceId: string): string;
};
