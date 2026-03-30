import { routes } from "@/lib/routes";
import type { JobRecord } from "./jobTypes";
import { phaseLabel } from "./jobTypes";
import { isActivePipeline } from "./jobQueries";

function startOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function isCreatedToday(j: JobRecord): boolean {
  const t = new Date(j.createdAt).getTime();
  return t >= startOfToday();
}

export type DashboardKpiTone = "up" | "flat" | "warn" | "highlight";

export interface DashboardKpiDerived {
  id: string;
  label: string;
  value: string;
  trend: string;
  trendIcon?: string;
  trendTone: DashboardKpiTone;
}

export function deriveDashboardKpis(jobs: JobRecord[]): DashboardKpiDerived[] {
  const active = jobs.filter(isActivePipeline);
  const appliedLike = (p: JobRecord["phase"]) =>
    ["applied", "written", "interview", "finalRound", "rejected", "withdrawn", "offer"].includes(p);
  const totalApplied = active.filter((j) => appliedLike(j.phase)).length;
  const interview = active.filter((j) => j.phase === "interview" || j.phase === "finalRound").length;
  const rejected = active.filter((j) => j.phase === "rejected" || j.phase === "withdrawn").length;
  const offers = active.filter((j) => j.phase === "offer").length;
  const urgent = active.filter((j) => j.priority === "high" && (j.phase === "toApply" || j.phase === "applied")).length;
  const todayNew = active.filter(isCreatedToday).length;

  return [
    { id: "k1", label: "总申请数", value: String(totalApplied), trend: "实时", trendTone: "up" },
    { id: "k2", label: "面试数", value: String(interview), trend: "活跃", trendIcon: "trending_up", trendTone: "up" },
    { id: "k3", label: "拒绝/放弃", value: String(rejected), trend: "累计", trendTone: "flat" },
    { id: "k4", label: "Offer", value: String(offers), trend: offers > 0 ? "+1" : "—", trendTone: "highlight" },
    { id: "k5", label: "高优待办", value: String(urgent), trend: "需关注", trendTone: "warn" },
    { id: "k6", label: "今日新增", value: String(todayNew), trend: "岗位", trendIcon: "arrow_upward", trendTone: "up" },
  ];
}

export interface DashboardAiAction {
  id: string;
  icon: string;
  tag: string;
  title: string;
  desc: string;
  href: string;
}

export function deriveDashboardAiActions(jobs: JobRecord[]): DashboardAiAction[] {
  const active = jobs.filter(isActivePipeline);
  const toApply = active
    .filter((j) => j.phase === "toApply")
    .sort((a, b) => b.matchPercent - a.matchPercent)[0];
  const wish = active.filter((j) => j.phase === "wishlist").sort((a, b) => b.matchPercent - a.matchPercent)[0];

  const actions: DashboardAiAction[] = [];
  if (toApply) {
    actions.push({
      id: "a1",
      icon: "rocket_launch",
      tag: `高匹配 ${toApply.matchPercent}%`,
      title: `立即投递：${toApply.company} - ${toApply.title}`,
      desc: toApply.deadlineLabel ? `截止相关：${toApply.deadlineLabel}` : "建议尽快完成投递并记录投递日期。",
      href: routes.jobDetail(toApply.id),
    });
  } else {
    actions.push({
      id: "a1",
      icon: "rocket_launch",
      tag: "待补充",
      title: "暂无待投递岗位",
      desc: "在岗位列表中新增岗位，或从情报中心同步机会。",
      href: routes.jobsNew,
    });
  }
  if (wish) {
    actions.push({
      id: "a2",
      icon: "edit_note",
      tag: "已收藏",
      title: `跟进收藏：${wish.company} · ${wish.title}`,
      desc: "可完善 JD 笔记并设置投递优先级。",
      href: routes.jobDetail(wish.id),
    });
  } else {
    actions.push({
      id: "a2",
      icon: "edit_note",
      tag: "建议",
      title: "优化简历关键词",
      desc: "保持岗位描述与简历要点对齐，提高匹配度。",
      href: routes.jobs,
    });
  }
  return actions.slice(0, 2);
}

export interface DashboardTodoItem {
  id: string;
  label: string;
  done: boolean;
}

export function deriveDashboardTodos(jobs: JobRecord[]): { items: DashboardTodoItem[]; done: number; total: number } {
  const active = jobs.filter(isActivePipeline);
  const pending = active.filter((j) => j.phase === "toApply").slice(0, 5);
  const items: DashboardTodoItem[] = pending.map((j) => ({
    id: j.id,
    label: `投递：${j.company} · ${j.title}`,
    done: false,
  }));
  if (items.length === 0) {
    items.push({ id: "placeholder", label: "在岗位列表新增或推进一条申请", done: false });
  }
  const done = active.filter((j) => j.phase === "offer").length;
  const total = Math.max(items.length + done, items.length);
  return { items: items.slice(0, 4), done: Math.min(done, 6), total: Math.max(total, 6) };
}

export function formatJobPhaseLine(j: JobRecord): string {
  return `${phaseLabel(j.phase)}${j.dates.appliedAt ? ` · 投递 ${j.dates.appliedAt}` : ""}`;
}
