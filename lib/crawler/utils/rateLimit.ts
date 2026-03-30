/**
 * TODO: 结合 Greenhouse ToS / robots 与公司策略，设置全局节流与重试上限。
 * MVP：单次列表 + 可选详情前简单延迟，避免突发请求。
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
