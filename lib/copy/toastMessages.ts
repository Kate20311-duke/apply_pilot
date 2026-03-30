/** 全产品统一的成功 / 提示文案（Toast） */

export const toastMessages = {
  loadingData: "正在加载本地数据",

  // 岗位
  jobSaved: "岗位信息已保存",
  jobCreated: "新增岗位已保存到本地",
  jobImported: (n: number, warn?: number) =>
    `已导入 ${n} 条岗位${warn ? `（${warn} 条提示）` : ""}`,
  jobImportSaved: "导入的岗位已保存",
  jobImportPasteFilled: "已从文本填充标题与公司，请检查并补充",
  jobLinkSavedWishlist: "已保存为收藏（含链接）",
  jobDeleted: "已移到回收站",
  jobRestored: "已恢复岗位",
  jobPurged: "已永久删除",
  jobArchived: "已归档",
  jobRestoredActive: "已恢复为进行中",
  phaseUpdated: "申请状态已更新",
  priorityUpdated: "优先级已更新",
  aiOptimized: "已标记为已优化",

  // 列表 / 筛选
  filtersCleared: "筛选条件已清空",
  searchCleared: "已清空搜索",

  // 来源
  sourceAddHint: "请在页面下方「添加新来源」表单中填写并保存",
  sourceAdded: "来源已添加",
  sourceRemoved: "来源已删除",
  sourceSyncDone: "同步完成，岗位列表已更新",
  sourceSyncFail: "同步失败（演示）：已记录失败状态",
  sourceSyncRealFail: "同步未完成，请检查 Greenhouse 来源地址或网络",
  sourceSyncPartial: (errs: number) => `同步完成，有 ${errs} 条岗位写入异常，其余已更新`,
  sourceRowSyncOk: "该来源已同步",
  sourceRowSyncFailDemo: "已标记同步失败（演示）",
  sourceSyncNoTargets: "没有可同步的来源（需启用且支持 Greenhouse）",

  // 追踪
  trackingMarkedDone: "已标记为已处理",

  // 统计 / 演示
  analyticsRangeChanged: (label: string) => `统计范围已切换为：${label}`,
  demoLoadOk: "列表已刷新",
  demoRetryOk: "已重试加载",

  // 简历 / AI
  resumeSaved: "简历正文已保存",
  resumeSummarySaved: "简历摘要已保存",
  resumeAllSaved: "简历正文与摘要已保存到本地",
  resumeExcerptOk: "已从正文截取并写入摘要",
  resumeLinesFilled: "已从简历按行填入 Bullet",
  resumeEmptyShort: "简历为空，无法填入",
  resumeExcerpt800ForCover: "已用简历前 800 字填入求职摘要",
  aiJdCopied: "已复制 JD 解析",
  aiMatchCopied: "已复制匹配分析",
  aiBulletsCopied: "已复制 Bullet 改写",
  aiCoverCopied: "已复制求职信",
  aiJdFailed: "JD 解析失败，请重试",
  aiMatchFailed: "简历匹配分析失败，请重试",
  aiBulletFailed: "Bullet 改写失败，请重试",
  aiCoverFailed: "求职信生成失败，请重试",
  copyFailed: "复制失败，请手动选择文本",
  exportTxtOk: "已下载文本报告",
  exportJsonOk: "已下载 JSON 报告",
  featureHistoryPlaceholder: "历史日志功能筹备中",
} as const;
