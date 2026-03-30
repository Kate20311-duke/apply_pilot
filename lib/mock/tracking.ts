import { jobsTableMock, type JobItem, type JobStatus } from "./jobs";

/** 与看板列对应的 key（与 JobStatus 对齐，列标题沿用 Stitch 中文） */
export type TrackingColumnKey = JobStatus;

export interface TrackingCardConfig {
  jobId: string;
  column: TrackingColumnKey;
  /** 卡片右上角标签，默认用岗位 match */
  matchBadge?: string;
  matchBadgeClass?: string;
  /** 截止展示短文案 */
  deadlineLine?: string;
  /** 副标签（如「已等待 5 天」） */
  metaPill?: string;
  metaPillClass?: string;
  /** 列内提醒条 */
  banner?: { text: string; className: string };
  /** 整卡 extra class */
  cardClass?: string;
}

/** 使用 jobsTableMock 的真实 id；列分布覆盖 5 列以便演示（Offer 列可为空） */
export const trackingCardsMock: TrackingCardConfig[] = [
  {
    jobId: "bytedance-da",
    column: "wishlist",
    matchBadge: "78% 匹配",
    deadlineLine: "截止: 12月20日",
    cardClass: "border border-transparent hover:border-primary/20 hover:shadow-md",
  },
  {
    jobId: "alibaba-fe",
    column: "toApply",
    matchBadge: "即将截止",
    deadlineLine: "截止: 48h 内",
    metaPillClass: "rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter text-amber-600",
    metaPill: "即将截止",
    banner: {
      text: "建议今日完成投递",
      className: "mb-4 rounded-lg border border-amber-100 bg-amber-50 p-2",
    },
    cardClass: "border-l-4 border-amber-400",
  },
  {
    jobId: "google-se",
    column: "applied",
    matchBadge: "85% 匹配",
    metaPill: "已等待 5 天",
    metaPillClass: "rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500",
    deadlineLine: "投递于 10月18日",
  },
  {
    jobId: "tencent-pm",
    column: "interview",
    matchBadge: "二轮面试",
    matchBadgeClass: "rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-600",
    banner: {
      text: "下一步：技术终面 (明天 14:00)",
      className: "mb-4 rounded-lg border border-purple-100 bg-purple-50 p-2",
    },
    cardClass: "ring-2 ring-purple-100",
  },
];

export const trackingColumnUi: Record<
  TrackingColumnKey,
  { title: string; dotClass: string }
> = {
  wishlist: { title: "已收藏", dotClass: "bg-slate-300" },
  toApply: { title: "待投递", dotClass: "bg-amber-400" },
  applied: { title: "已投递", dotClass: "bg-blue-500" },
  interview: { title: "面试中", dotClass: "bg-purple-500" },
  offer: { title: "Offer/录用", dotClass: "bg-emerald-500" },
};

export function getJobById(id: string): JobItem | undefined {
  return jobsTableMock.find((j) => j.id === id);
}

export const trackingColumnOrder: TrackingColumnKey[] = [
  "wishlist",
  "toApply",
  "applied",
  "interview",
  "offer",
];
