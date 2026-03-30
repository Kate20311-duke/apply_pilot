export type AnalyticsRangeId = "30d" | "quarter" | "month";

export interface AnalyticsRangeOption {
  id: AnalyticsRangeId;
  label: string;
}

export const analyticsRangeOptions: AnalyticsRangeOption[] = [
  { id: "30d", label: "最近30天" },
  { id: "quarter", label: "本季度" },
  { id: "month", label: "本月" },
];

export interface AnalyticsKpi {
  id: string;
  label: string;
  value: string;
  trend: string;
  trendUp?: boolean;
  icon: string;
  dark?: boolean;
}

export interface AnalyticsChannelRow {
  name: string;
  applied: number;
  interview: number;
  /** indigo-500 条占比的视觉宽度 0-100 */
  appliedBarPct: number;
  interviewBarPct: number;
}

export interface AnalyticsResumeBar {
  label: string;
  rateLabel: string;
  heightPct: number; // 相对最高柱
  highlight?: boolean;
}

export interface AnalyticsAlertRow {
  id: string;
  companyJob: string;
  channel: string;
  silentDays: string;
  actionLabel: string;
}

export interface AnalyticsPieSlice {
  label: string;
  count: number;
  pct: number;
  color: "indigo-500" | "indigo-200" | "slate-200";
}

export interface AnalyticsSnapshot {
  insightHtmlParts: {
    highlightRole: string;
    goodPct: string;
    badIndustry: string;
    badPct: string;
  };
  kpis: AnalyticsKpi[];
  funnel: {
    appliedToInterviewPct: number;
    appliedToInterviewBarPct: number;
    interviewToOfferPct: number;
    interviewToOfferBarPct: number;
    offerCount: number;
    badgeLabel: string;
  };
  channels: AnalyticsChannelRow[];
  resumeBars: AnalyticsResumeBar[];
  resumeConclusion: string;
  alerts: AnalyticsAlertRow[];
  alertBadgeCount: string;
  pie: { total: number; slices: AnalyticsPieSlice[]; dashOffset: string };
}

const snapshots: Record<AnalyticsRangeId, AnalyticsSnapshot> = {
  "30d": {
    insightHtmlParts: {
      highlightRole: "数据分析岗位",
      goodPct: "15%",
      badIndustry: "金融科技",
      badPct: "4%",
    },
    kpis: [
      {
        id: "k1",
        label: "投递总数",
        value: "128",
        trend: "+12%",
        trendUp: true,
        icon: "send",
      },
      {
        id: "k2",
        label: "面试邀请",
        value: "14",
        trend: "+20%",
        trendUp: true,
        icon: "groups",
      },
      {
        id: "k3",
        label: "全链路转化漏斗",
        value: "",
        trend: "",
        icon: "",
        dark: true,
      },
    ],
    funnel: {
      appliedToInterviewPct: 10.9,
      appliedToInterviewBarPct: 11,
      interviewToOfferPct: 14.3,
      interviewToOfferBarPct: 14,
      offerCount: 2,
      badgeLabel: "高于同类 85%",
    },
    channels: [
      { name: "LinkedIn", applied: 45, interview: 8, appliedBarPct: 60, interviewBarPct: 15 },
      { name: "BOSS 直聘", applied: 52, interview: 4, appliedBarPct: 70, interviewBarPct: 8 },
      { name: "内推渠道", applied: 12, interview: 6, appliedBarPct: 20, interviewBarPct: 12 },
    ],
    resumeBars: [
      { label: "AI 定制化", rateLabel: "28.5%", heightPct: 100, highlight: true },
      { label: "通用简历", rateLabel: "8.2%", heightPct: 30 },
    ],
    resumeConclusion:
      "定制化简历能够显著提升 HR 的查阅意愿，建议在优质岗位投递时优先使用定制化版本。",
    alerts: [
      { id: "a1", companyJob: "字节跳动 · 产品经理", channel: "LinkedIn", silentDays: "14天", actionLabel: "投递相似岗" },
      { id: "a2", companyJob: "蚂蚁集团 · 数据专家", channel: "内推", silentDays: "10天", actionLabel: "联系推荐人" },
      { id: "a3", companyJob: "腾讯 · UI设计师", channel: "BOSS直聘", silentDays: "8天", actionLabel: "打招呼" },
    ],
    alertBadgeCount: "需跟进 4",
    pie: {
      total: 128,
      slices: [
        { label: "进行中", count: 96, pct: 75, color: "indigo-500" },
        { label: "面试中", count: 19, pct: 15, color: "indigo-200" },
        { label: "已拒绝", count: 13, pct: 10, color: "slate-200" },
      ],
      dashOffset: "62.8",
    },
  },
  quarter: {
    insightHtmlParts: {
      highlightRole: "全栈与平台岗位",
      goodPct: "22%",
      badIndustry: "传统制造业",
      badPct: "3%",
    },
    kpis: [
      { id: "k1", label: "投递总数", value: "412", trend: "+8%", trendUp: true, icon: "send" },
      { id: "k2", label: "面试邀请", value: "38", trend: "+6%", trendUp: true, icon: "groups" },
      { id: "k3", label: "全链路转化漏斗", value: "", trend: "", icon: "", dark: true },
    ],
    funnel: {
      appliedToInterviewPct: 9.2,
      appliedToInterviewBarPct: 9,
      interviewToOfferPct: 11.0,
      interviewToOfferBarPct: 11,
      offerCount: 4,
      badgeLabel: "高于同类 78%",
    },
    channels: [
      { name: "LinkedIn", applied: 120, interview: 18, appliedBarPct: 55, interviewBarPct: 12 },
      { name: "BOSS 直聘", applied: 160, interview: 12, appliedBarPct: 72, interviewBarPct: 9 },
      { name: "内推渠道", applied: 55, interview: 22, appliedBarPct: 28, interviewBarPct: 14 },
    ],
    resumeBars: [
      { label: "AI 定制化", rateLabel: "31.2%", heightPct: 100, highlight: true },
      { label: "通用简历", rateLabel: "7.1%", heightPct: 25 },
    ],
    resumeConclusion: "本季度整体回复率抬升，建议继续保持岗位分桶与简历版本映射。",
    alerts: [
      { id: "a1", companyJob: "美团 · 商家产品经理", channel: "内推", silentDays: "21天", actionLabel: "投递相似岗" },
      { id: "a2", companyJob: "京东 · 后端开发", channel: "官网", silentDays: "16天", actionLabel: "联系内推" },
    ],
    alertBadgeCount: "需跟进 2",
    pie: {
      total: 412,
      slices: [
        { label: "进行中", count: 300, pct: 73, color: "indigo-500" },
        { label: "面试中", count: 70, pct: 17, color: "indigo-200" },
        { label: "已拒绝", count: 42, pct: 10, color: "slate-200" },
      ],
      dashOffset: "68",
    },
  },
  month: {
    insightHtmlParts: {
      highlightRole: "产品与增长岗位",
      goodPct: "18%",
      badIndustry: "外包交付",
      badPct: "5%",
    },
    kpis: [
      { id: "k1", label: "投递总数", value: "86", trend: "+4%", trendUp: true, icon: "send" },
      { id: "k2", label: "面试邀请", value: "9", trend: "-2%", trendUp: false, icon: "groups" },
      { id: "k3", label: "全链路转化漏斗", value: "", trend: "", icon: "", dark: true },
    ],
    funnel: {
      appliedToInterviewPct: 12.5,
      appliedToInterviewBarPct: 12,
      interviewToOfferPct: 16.7,
      interviewToOfferBarPct: 17,
      offerCount: 1,
      badgeLabel: "高于同类 72%",
    },
    channels: [
      { name: "LinkedIn", applied: 28, interview: 5, appliedBarPct: 58, interviewBarPct: 14 },
      { name: "BOSS 直聘", applied: 34, interview: 3, appliedBarPct: 65, interviewBarPct: 7 },
      { name: "内推渠道", applied: 10, interview: 4, appliedBarPct: 22, interviewBarPct: 11 },
    ],
    resumeBars: [
      { label: "AI 定制化", rateLabel: "26.8%", heightPct: 100, highlight: true },
      { label: "通用简历", rateLabel: "9.0%", heightPct: 34 },
    ],
    resumeConclusion: "本月面试邀请略波动，建议对齐「高匹配岗位」的简历关键词密度。",
    alerts: [
      { id: "a1", companyJob: "拼多多 · 数据分析师", channel: "BOSS直聘", silentDays: "12天", actionLabel: "打招呼" },
    ],
    alertBadgeCount: "需跟进 1",
    pie: {
      total: 86,
      slices: [
        { label: "进行中", count: 60, pct: 70, color: "indigo-500" },
        { label: "面试中", count: 15, pct: 17, color: "indigo-200" },
        { label: "已拒绝", count: 11, pct: 13, color: "slate-200" },
      ],
      dashOffset: "75",
    },
  },
};

export function getAnalyticsSnapshot(range: AnalyticsRangeId): AnalyticsSnapshot {
  return snapshots[range];
}
