import type { SourceRecord } from "@/lib/local/sourceTypes";
import type { SourceAdapter } from "./adapters/base";
import { greenhouseBoardAdapter } from "./adapters/greenhouseBoard";
import { mockBoardAdapter } from "./adapters/mockBoard";

export type AdapterSelectOptions = {
  forceMock?: boolean;
};

/**
 * 注册表：未来在此挂载多 adapter。MVP 仅 Greenhouse + mock fallback。
 * TODO: LinkedIn/Indeed 等需独立合规评估、robots/ToS、速率限制后再接 adapter。
 */
export function tryResolveAdapter(source: SourceRecord, opts: AdapterSelectOptions): SourceAdapter | null {
  if (opts.forceMock || process.env.APPLYPILOT_CRAWL_USE_MOCK === "true") {
    return mockBoardAdapter;
  }
  if (greenhouseBoardAdapter.supports(source)) {
    return greenhouseBoardAdapter;
  }
  return null;
}

export function resolveAdapterOrThrow(source: SourceRecord, opts: AdapterSelectOptions): SourceAdapter {
  const a = tryResolveAdapter(source, opts);
  if (!a) {
    throw new Error(
      `来源「${source.name}」暂不支持自动同步。请使用 Greenhouse 类型并填写 boards.greenhouse.io/… 或 board token。`,
    );
  }
  return a;
}
