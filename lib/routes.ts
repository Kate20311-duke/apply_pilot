/** 应用内路由常量（中文文案保留在页面，slug 仅用于路径） */
export const routes = {
  home: "/",
  dashboard: "/dashboard",
  jobs: "/jobs",
  jobsNew: "/jobs/new",
  jobsImport: "/jobs/import",
  jobDetail: (jobId: string) => `/jobs/${jobId}`,
  tracking: "/tracking",
  analytics: "/analytics",
  sources: "/sources",
  /** 全局简历正文 + 摘要（供 AI 工作台引用） */
  resume: "/resume",
  /** 帮助与占位说明（替代页脚 # 死链） */
  help: "/help",
} as const;
