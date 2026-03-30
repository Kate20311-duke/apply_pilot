/** AI 任务完成提示（统一「演示 / 在线」后缀） */

export function formatAiDone(label: string, mode: "mock" | "live", regen: boolean): string {
  const phase = regen ? `已重新${label}` : `${label}已完成`;
  const env = mode === "mock" ? "演示" : "在线";
  return `${phase}（${env}）`;
}
