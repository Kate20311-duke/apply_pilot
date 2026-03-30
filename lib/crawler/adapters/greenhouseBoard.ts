/**
 * Greenhouse Job Board API（公开 GET，无需认证）。
 * TODO：若站点禁用自动化或 API 策略变更，需停用并提示用户。
 * @see https://developers.greenhouse.io/job-board.html
 */

import type { SourceRecord } from "@/lib/local/sourceTypes";
import { computeDedupeKey as defaultDedupeKey } from "../dedupe";
import { stripHtmlToText } from "../normalize";
import type { CrawlJobDetailRaw, CrawlJobListItemRaw, NormalizedCrawlJob, SourceAdapterContext } from "../types";
import { crawlFetch } from "../utils/fetch";
import { parseGreenhouseBoardToken } from "../utils/url";
import type { SourceAdapter } from "./base";

const API = "https://boards-api.greenhouse.io/v1/boards";

type GhJob = {
  id: number;
  title: string;
  absolute_url: string;
  updated_at?: string;
  location?: { name?: string } | null;
  content?: string | null;
};

type GhJobsResponse = { jobs: GhJob[] };
type GhBoardResponse = { name?: string };

const GH_RAW = "__gh_job";
const GH_COMPANY = "__gh_company";

function itemWrap(job: GhJob, companyName: string): CrawlJobListItemRaw {
  return {
    [GH_RAW]: job,
    [GH_COMPANY]: companyName,
  };
}

function readGhJob(raw: CrawlJobListItemRaw | CrawlJobDetailRaw): { job: GhJob; company: string } {
  const job = raw[GH_RAW] as GhJob;
  const company = String(raw[GH_COMPANY] ?? "");
  return { job, company };
}

export const greenhouseBoardAdapter: SourceAdapter = {
  id: "greenhouse-board-v1",

  supports(source: SourceRecord): boolean {
    if (source.kind === "greenhouse") return true;
    const t = parseGreenhouseBoardToken(source.baseUrl);
    return Boolean(t);
  },

  async fetchJobList(ctx: SourceAdapterContext): Promise<CrawlJobListItemRaw[]> {
    const token =
      parseGreenhouseBoardToken(ctx.source.baseUrl) ??
      (ctx.source.kind === "greenhouse" ? parseGreenhouseBoardToken(ctx.source.name) : null);
    if (!token) {
      throw new Error("无法解析 Greenhouse board：请在来源中填写 boards.greenhouse.io/… 或 board token");
    }

    const boardUrl = `${API}/${encodeURIComponent(token)}`;
    const jobsUrl = `${API}/${encodeURIComponent(token)}/jobs?content=true`;

    const [boardRes, jobsRes] = await Promise.all([crawlFetch(boardUrl), crawlFetch(jobsUrl)]);

    if (!boardRes.ok) {
      throw new Error(`Greenhouse board 请求失败 (${boardRes.status})。请检查 board token 是否正确。`);
    }
    if (!jobsRes.ok) {
      throw new Error(`Greenhouse jobs 请求失败 (${jobsRes.status})。`);
    }

    const boardJson = (await boardRes.json()) as GhBoardResponse;
    const jobsJson = (await jobsRes.json()) as GhJobsResponse;
    const companyName = boardJson.name?.trim() || ctx.source.name || "—";
    const jobs = Array.isArray(jobsJson.jobs) ? jobsJson.jobs : [];
    return jobs.map((j) => itemWrap(j, companyName));
  },

  async fetchJobDetail(): Promise<CrawlJobDetailRaw | null> {
    return null;
  },

  normalizeJob(raw: CrawlJobListItemRaw | CrawlJobDetailRaw): NormalizedCrawlJob {
    const { job, company } = readGhJob(raw);
    const loc = job.location?.name?.trim() || "—";
    const jd = stripHtmlToText(job.content ?? undefined);
    return {
      externalId: String(job.id),
      title: job.title?.trim() || "未命名岗位",
      company,
      location: loc,
      sourceUrl: job.absolute_url?.trim() || "",
      jdText: jd,
      publishedAt: job.updated_at?.slice(0, 10),
    };
  },

  computeDedupeKey(n: NormalizedCrawlJob, sourceId: string): string {
    return defaultDedupeKey(n, sourceId);
  },
};
