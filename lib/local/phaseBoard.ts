import type { ApplicationPhase } from "./jobTypes";

/** 与 Stitch 看板列一致（已结束岗位不占用列，仅在列表中可见） */
export type BoardColumn = "wishlist" | "toApply" | "applied" | "interview" | "offer";

export function phaseToBoardColumn(phase: ApplicationPhase): BoardColumn | null {
  switch (phase) {
    case "wishlist":
      return "wishlist";
    case "toApply":
      return "toApply";
    case "applied":
    case "written":
      return "applied";
    case "interview":
    case "finalRound":
      return "interview";
    case "offer":
      return "offer";
    case "rejected":
    case "withdrawn":
      return null;
    default:
      return null;
  }
}

export function boardColumnOrder(): BoardColumn[] {
  return ["wishlist", "toApply", "applied", "interview", "offer"];
}
