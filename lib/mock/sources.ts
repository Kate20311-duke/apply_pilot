import { routes } from "@/lib/routes";

export type SourceSyncKind = "live" | "crawl" | "api" | "paused";

export interface SourceSummaryKpi {
  id: string;
  labelShort: string;
  value: string;
  description: string;
  icon: string;
  iconBgClass: string;
  iconTextClass: string;
}

export interface SourceCardMock {
  id: string;
  name: string;
  icon: string;
  iconBgClass: string;
  iconTextClass: string;
  syncKind: SourceSyncKind;
  syncLabel: string;
  syncDotClass: string;
  qualityScore: string;
  qualityColorClass: string;
  chartBgClass: string;
  /** 7 根柱高度 % */
  chartBars: number[];
  chartBarColorClass: string;
  trendLabel: string;
  trendIcon: string;
  trendClass: string;
  trendValue: string;
  todayLabel: string;
  primaryActionIcon: string;
  primaryActionLabel: string;
}

export interface SourceActivityItem {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  dotClass: string;
}

export interface SourceHotJobItem {
  id: string;
  title: string;
  badge: string;
  badgeClass: string;
  company: string;
  location: string;
  statLine: string;
  timeLine: string;
  iconBgClass: string;
  iconTextClass: string;
  href: string;
}

export const sourcesSummaryMock: SourceSummaryKpi[] = [
  {
    id: "s1",
    labelShort: "7D Total",
    value: "842",
    description: "近 7 天新增岗位总数",
    icon: "calendar_today",
    iconBgClass: "bg-blue-50",
    iconTextClass: "text-blue-600",
  },
  {
    id: "s2",
    labelShort: "Global Dedup",
    value: "42.8%",
    description: "全网抓取去重率",
    icon: "auto_fix_high",
    iconBgClass: "bg-emerald-50",
    iconTextClass: "text-emerald-600",
  },
  {
    id: "s3",
    labelShort: "Daily New",
    value: "128",
    description: "今日新增岗位数",
    icon: "trending_up",
    iconBgClass: "bg-amber-50",
    iconTextClass: "text-amber-600",
  },
  {
    id: "s4",
    labelShort: "Health",
    value: "运行正常",
    description: "4个来源实时同步中",
    icon: "sync",
    iconBgClass: "bg-slate-50",
    iconTextClass: "text-slate-600",
  },
];

export const sourcesCardsMock: SourceCardMock[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: "work",
    iconBgClass: "bg-blue-600",
    iconTextClass: "text-white",
    syncKind: "live",
    syncLabel: "实时同步",
    syncDotClass: "bg-emerald-500",
    qualityScore: "4.8/5.0",
    qualityColorClass: "text-blue-600",
    chartBgClass: "bg-blue-50/30",
    chartBars: [40, 60, 35, 85, 70, 95, 45],
    chartBarColorClass: "bg-blue-100",
    trendLabel: "活跃度趋势",
    trendIcon: "trending_up",
    trendClass: "text-emerald-600",
    trendValue: "+12%",
    todayLabel: "+48 岗位",
    primaryActionIcon: "analytics",
    primaryActionLabel: "查看深度报告",
  },
  {
    id: "company-site",
    name: "公司官网",
    icon: "apartment",
    iconBgClass: "bg-slate-900",
    iconTextClass: "text-white",
    syncKind: "crawl",
    syncLabel: "自动爬取",
    syncDotClass: "bg-blue-500",
    qualityScore: "4.9/5.0",
    qualityColorClass: "text-slate-900",
    chartBgClass: "bg-slate-50",
    chartBars: [30, 25, 40, 35, 50, 45, 60],
    chartBarColorClass: "bg-slate-800",
    trendLabel: "活跃度趋势",
    trendIcon: "trending_up",
    trendClass: "text-emerald-600",
    trendValue: "+5%",
    todayLabel: "+12 岗位",
    primaryActionIcon: "settings",
    primaryActionLabel: "抓取策略配置",
  },
  {
    id: "greenhouse",
    name: "Greenhouse",
    icon: "hub",
    iconBgClass: "bg-emerald-500",
    iconTextClass: "text-white",
    syncKind: "api",
    syncLabel: "API 连接",
    syncDotClass: "bg-slate-400",
    qualityScore: "4.2/5.0",
    qualityColorClass: "text-emerald-600",
    chartBgClass: "bg-emerald-50",
    chartBars: [50, 55, 45, 40, 35, 30, 25],
    chartBarColorClass: "bg-emerald-200",
    trendLabel: "活跃度趋势",
    trendIcon: "horizontal_rule",
    trendClass: "text-slate-400",
    trendValue: "稳定",
    todayLabel: "+5 岗位",
    primaryActionIcon: "link",
    primaryActionLabel: "管理集成连接",
  },
];

export const sourcesActivitiesMock: SourceActivityItem[] = [
  {
    id: "act1",
    title: "LinkedIn 同步成功",
    body: "抓取 48 个职位，24 个高度匹配，已智能入库。",
    timeLabel: "10 mins ago",
    dotClass: "bg-emerald-500",
  },
  {
    id: "act2",
    title: "跨平台去重引擎",
    body: "发现 12 个重复职位描述，已自动合并为单一情报点。",
    timeLabel: "25 mins ago",
    dotClass: "bg-blue-500",
  },
  {
    id: "act3",
    title: "API 连接波动",
    body: "Handshake 响应变慢，系统已自动切换至缓存优先模式。",
    timeLabel: "1 hour ago",
    dotClass: "bg-amber-500",
  },
];

export const sourcesHotJobsMock: SourceHotJobItem[] = [
  {
    id: "hj1",
    title: "Senior Frontend Engineer",
    badge: "Trending",
    badgeClass: "bg-blue-50 text-blue-600",
    company: "Tiktok",
    location: "Singapore (Remote)",
    statLine: "120+ 申请",
    timeLine: "3 小时前抓取",
    iconBgClass: "bg-blue-100",
    iconTextClass: "text-blue-600",
    href: routes.jobDetail("google-se"),
  },
  {
    id: "hj2",
    title: "Product Designer (AI Focus)",
    badge: "Hot",
    badgeClass: "bg-emerald-50 text-emerald-600",
    company: "OpenAI",
    location: "San Francisco",
    statLine: "450+ 申请",
    timeLine: "5 小时前抓取",
    iconBgClass: "bg-emerald-100",
    iconTextClass: "text-emerald-600",
    href: routes.jobDetail("demo"),
  },
  {
    id: "hj3",
    title: "Software Engineer Intern",
    badge: "New",
    badgeClass: "bg-amber-50 text-amber-600",
    company: "Ant Group",
    location: "Hangzhou",
    statLine: "新发布",
    timeLine: "1 小时前抓取",
    iconBgClass: "bg-amber-100",
    iconTextClass: "text-amber-600",
    href: routes.jobDetail("alibaba-fe"),
  },
];
