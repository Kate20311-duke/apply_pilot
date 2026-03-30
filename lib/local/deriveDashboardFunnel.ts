import type { JobRecord } from "./jobTypes";
import { isActivePipeline } from "./jobQueries";

/** 与仪表盘漏斗四段视觉对齐的本地计数 */
export function deriveDashboardFunnel(jobs: JobRecord[]) {
  const a = jobs.filter(isActivePipeline);
  const wishlist = a.filter((j) => j.phase === "wishlist").length;
  const inProgress = a.filter((j) => ["toApply", "applied", "written"].includes(j.phase)).length;
  const interview = a.filter((j) => j.phase === "interview" || j.phase === "finalRound").length;
  const offer = a.filter((j) => j.phase === "offer").length;
  return { wishlist, inProgress, interview, offer };
}
