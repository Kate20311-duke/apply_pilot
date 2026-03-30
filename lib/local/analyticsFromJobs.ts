import type { AnalyticsRangeId, AnalyticsSnapshot } from "@/lib/mock/analytics";
import type { JobRecord } from "./jobTypes";
import { isActivePipeline } from "./jobQueries";

function inActivityRange(j: JobRecord, range: AnalyticsRangeId): boolean {
  const t = Math.max(new Date(j.createdAt).getTime(), new Date(j.updatedAt).getTime());
  const now = Date.now();
  const day = 86400000;
  if (range === "30d") return now - t < 30 * day;
  if (range === "month") return now - t < 30 * day;
  if (range === "quarter") return now - t < 90 * day;
  return true;
}

function countPhase(jobs: JobRecord[], phases: JobRecord["phase"][]): number {
  return jobs.filter((j) => phases.includes(j.phase)).length;
}

/** 由本地岗位推导 Analytics 页所需数据结构（保留少量文案型 mock 结论句式） */
export function buildAnalyticsFromJobs(jobs: JobRecord[], range: AnalyticsRangeId): AnalyticsSnapshot {
  const scoped = jobs.filter((j) => isActivePipeline(j) && inActivityRange(j, range));

  const wish = countPhase(scoped, ["wishlist"]);
  const toApply = countPhase(scoped, ["toApply"]);
  const applied = countPhase(scoped, ["applied", "written"]);
  const interviewing = countPhase(scoped, ["interview", "finalRound"]);
  const offers = countPhase(scoped, ["offer"]);
  const ended = countPhase(scoped, ["rejected", "withdrawn"]);

  const submitted = applied + interviewing + offers + ended;

  const appliedToInterviewPct = submitted > 0 ? Math.round((interviewing / submitted) * 1000) / 10 : 0;
  const interviewToOfferPct = interviewing > 0 ? Math.round((offers / interviewing) * 1000) / 10 : 0;

  const bySource = new Map<string, { ap: number; iv: number }>();
  for (const j of scoped) {
    const key = j.source || "其他";
    const cur = bySource.get(key) ?? { ap: 0, iv: 0 };
    if (["applied", "written", "interview", "finalRound", "offer", "rejected", "withdrawn"].includes(j.phase)) cur.ap += 1;
    if (["interview", "finalRound", "offer"].includes(j.phase)) cur.iv += 1;
    bySource.set(key, cur);
  }
  const channelRows = Array.from(bySource.entries())
    .map(([name, v]) => ({ name, applied: v.ap, interview: v.iv }))
    .sort((a, b) => b.applied - a.applied)
    .slice(0, 5);
  const maxAp = Math.max(1, ...channelRows.map((r) => r.applied));
  const maxIv = Math.max(1, ...channelRows.map((r) => r.interview));
  const channels = channelRows.map((r) => ({
    name: r.name,
    applied: r.applied,
    interview: r.interview,
    appliedBarPct: Math.round((r.applied / maxAp) * 100),
    interviewBarPct: Math.round((r.interview / maxIv) * 100),
  }));

  const avgMatch = scoped.length ? Math.round(scoped.reduce((s, j) => s + j.matchPercent, 0) / scoped.length) : 72;
  const resumeBars = [
    { label: "高匹配岗位占比", rateLabel: `${Math.min(99, avgMatch + 5)}%`, heightPct: 100, highlight: true as const },
    { label: "待优化收藏", rateLabel: `${Math.max(5, 100 - avgMatch)}%`, heightPct: Math.max(15, Math.round(100 - avgMatch)), highlight: false as const },
  ];

  const alerts = scoped
    .filter((j) => j.phase === "applied" && j.dates.appliedAt)
    .map((j) => {
      const days = Math.floor((Date.now() - new Date(j.dates.appliedAt!).getTime()) / 86400000);
      return { j, days };
    })
    .filter(({ days }) => days >= 5)
    .sort((a, b) => b.days - a.days)
    .slice(0, 5)
    .map(({ j, days }) => ({
      id: j.id,
      companyJob: `${j.company} · ${j.title}`,
      channel: j.source,
      silentDays: `${days}天`,
      actionLabel: "跟进进度",
    }));

  const inProgress = wish + toApply + applied;
  const pieTotal = scoped.length || 1;
  const s1 = inProgress;
  const s2 = interviewing;
  const s3 = ended;
  const p1 = Math.round((s1 / pieTotal) * 100);
  const p2 = Math.round((s2 / pieTotal) * 100);
  const p3 = Math.max(0, 100 - p1 - p2);
  const circumference = 251.2;
  const dashOffset = String(circumference * (1 - p1 / 100));

  const topCat = (() => {
    const m = new Map<string, number>();
    for (const j of scoped) {
      m.set(j.category, (m.get(j.category) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "全部分类";
  })();

  return {
    insightHtmlParts: {
      highlightRole: topCat === "tech" ? "技术岗位" : topCat === "product" ? "产品岗位" : "当前岗位池",
      goodPct: `${Math.min(35, 10 + Math.round(offers * 3))}%`,
      badIndustry: ended > offers ? "结束阶段" : "低活跃渠道",
      badPct: `${Math.max(4, Math.min(40, ended * 2))}%`,
    },
    kpis: [
      {
        id: "k1",
        label: "投递总数",
        value: String(submitted),
        trend: submitted > 0 ? `+${submitted}` : "—",
        trendUp: true,
        icon: "send",
      },
      {
        id: "k2",
        label: "面试邀请",
        value: String(interviewing),
        trend: interviewing > 0 ? `+${interviewing}` : "—",
        trendUp: interviewing >= 0,
        icon: "groups",
      },
      { id: "k3", label: "全链路转化漏斗", value: "", trend: "", icon: "", dark: true },
    ],
    funnel: {
      appliedToInterviewPct: appliedToInterviewPct,
      appliedToInterviewBarPct: Math.min(100, Math.round(appliedToInterviewPct)),
      interviewToOfferPct: interviewToOfferPct,
      interviewToOfferBarPct: Math.min(100, Math.round(interviewToOfferPct)),
      offerCount: offers,
      badgeLabel: offers > 0 ? "持续更新" : "继续投递",
    },
    channels: channels.length
      ? channels
      : [{ name: "暂无渠道数据", applied: 0, interview: 0, appliedBarPct: 0, interviewBarPct: 0 }],
    resumeBars,
    resumeConclusion: `当前样本 ${scoped.length} 条：平均匹配度约 ${avgMatch}%。优先处理待投递与高优先级岗位，并记录关键日期以便复盘。`,
    alerts: alerts.length
      ? alerts
      : [
          {
            id: "placeholder",
            companyJob: "暂无长期无反馈记录",
            channel: "—",
            silentDays: "—",
            actionLabel: "去岗位列表",
          },
        ],
    alertBadgeCount: `需跟进 ${alerts.length}`,
    pie: {
      total: scoped.length,
      slices: [
        { label: "进行中", count: s1, pct: p1, color: "indigo-500" },
        { label: "面试中", count: s2, pct: p2, color: "indigo-200" },
        { label: "已拒绝/放弃", count: s3, pct: p3, color: "slate-200" },
      ],
      dashOffset,
    },
  };
}
