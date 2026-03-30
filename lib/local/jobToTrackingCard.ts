import type { JobRecord } from "./jobTypes";
import { isActivePipeline } from "./jobQueries";
import { phaseToBoardColumn } from "./phaseBoard";
import type { TrackingCardConfig } from "@/lib/mock/tracking";

function jobToCard(job: JobRecord): TrackingCardConfig | null {
  const column = phaseToBoardColumn(job.phase);
  if (!column) return null;

  let matchBadge: string | undefined;
  let matchBadgeClass: string | undefined;
  if (job.phase === "finalRound") {
    matchBadge = "终面";
    matchBadgeClass =
      "rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter text-purple-600";
  } else if (job.phase === "written") {
    matchBadge = "笔试/OA";
    matchBadgeClass =
      "rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter text-blue-600";
  } else {
    matchBadge = `${job.matchPercent}% 匹配`;
  }

  let deadlineLine = `截止: ${job.deadlineLabel}`;
  if (job.dates.appliedAt && (column === "applied" || job.phase === "written")) {
    deadlineLine = `投递于 ${job.dates.appliedAt}`;
  }

  let metaPill: string | undefined;
  let metaPillClass: string | undefined;
  if (job.phase === "toApply") {
    metaPill = "待投递";
    metaPillClass =
      "rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter text-amber-600";
  }

  let banner: TrackingCardConfig["banner"];
  if (column === "interview" && job.dates.interviewAt) {
    banner = {
      text: `面试日期：${job.dates.interviewAt}`,
      className: "mb-4 rounded-lg border border-purple-100 bg-purple-50 p-2",
    };
  } else if (column === "toApply") {
    banner = {
      text: "建议尽快完成投递并记录投递日期",
      className: "mb-4 rounded-lg border border-amber-100 bg-amber-50 p-2",
    };
  }

  const cardClass =
    column === "toApply"
      ? "border-l-4 border-amber-400 border border-transparent hover:border-primary/20 hover:shadow-md"
      : column === "interview"
        ? "ring-2 ring-purple-100 border border-transparent hover:border-primary/20 hover:shadow-md"
        : "border border-transparent hover:border-primary/20 hover:shadow-md";

  return {
    jobId: job.id,
    column,
    matchBadge,
    matchBadgeClass,
    deadlineLine,
    metaPill,
    metaPillClass,
    banner,
    cardClass,
  };
}

/** 未归档且仍处看板列内的岗位 → 追踪卡片 */
export function jobsToTrackingCards(jobs: JobRecord[]): TrackingCardConfig[] {
  return jobs
    .filter(isActivePipeline)
    .map(jobToCard)
    .filter((c): c is TrackingCardConfig => c != null);
}
