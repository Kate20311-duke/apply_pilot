import { routes } from "@/lib/routes";

export const dashboardMock = {
  breadcrumb: "仪表盘 / 概览",
  aiActions: [
    {
      id: "action-1",
      icon: "rocket_launch",
      tag: "高匹配 98%",
      title: "立即投递：字节跳动 - 资深产品",
      desc: "2 小时前发布，符合你的技能栈，建议今天内完成投递。",
      href: routes.jobDetail("demo"),
    },
    {
      id: "action-2",
      icon: "edit_note",
      tag: "急需优化",
      title: "优化简历：针对“美团”岗位",
      desc: "AI 发现你的项目描述缺少“数据驱动”关键词，点击自动补全。",
      href: routes.jobs,
    },
  ],
  workflowTodos: {
    done: 4,
    total: 6,
    items: [
      { id: "t1", label: "完成腾讯二面面试复盘报告", done: false },
      { id: "t2", label: "预约阿里 HR 确认面试时间", done: false },
      { id: "t3", label: "更新期望薪资范围", done: true },
    ],
  },
  kpis: [
    { id: "k1", label: "总申请数", value: "156", trend: "12%", trendIcon: "trending_up", trendTone: "up" as const },
    { id: "k2", label: "面试数", value: "12", trend: "2", trendIcon: "trending_up", trendTone: "up" as const },
    { id: "k3", label: "拒绝数", value: "45", trend: "持平", trendTone: "flat" as const },
    { id: "k4", label: "Offer", value: "2", trend: "+1", trendTone: "highlight" as const },
    { id: "k5", label: "即将截止", value: "8", trend: "需关注", trendTone: "warn" as const },
    { id: "k6", label: "今日新增", value: "24", trend: "5", trendIcon: "arrow_upward", trendTone: "up" as const },
  ],
} as const;

