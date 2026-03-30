/** 演示用 ?state=loading | empty | error 时 StatePanel 的补充说明（全站统一） */

export const stateDemoCopy = {
  loadingDescription: "正在模拟加载，数据仍来自本机浏览器，不会请求远程接口。",
  loadingJobsHint: "URL 参数：?state=loading",
  loadingAnalyticsHint: "URL 参数：?state=loading",
  jobDetailLoadingHint: "路径：/jobs/loading",
} as const;
