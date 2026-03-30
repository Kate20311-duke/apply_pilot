/**
 * 服务端抓取封装。TODO：遵守目标站 robots.txt、速率限制与 Greenhouse API 使用条款。
 * @see https://developers.greenhouse.io/job-board.html
 */
const DEFAULT_UA = "ApplyPilot/1.0 (sync; job board API)";

export async function crawlFetch(url: string, init?: RequestInit): Promise<Response> {
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 28_000);
  try {
    return await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        "User-Agent": DEFAULT_UA,
        ...init?.headers,
      },
      signal: ctrl.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(to);
  }
}
