"use client";

import { StatePanel } from "@/components/ui/StatePanel";

/** 各核心页首屏：本地数据加载中（统一文案与 StatePanel 样式） */
export function HydrationLoading(props: { surface?: "default" | "dashboard" | "analytics" }) {
  const surface = props.surface ?? "default";
  const bg =
    surface === "dashboard" ? "bg-[#f8f9fb]" : surface === "analytics" ? "bg-slate-50" : "bg-background";
  return (
    <div className={`flex min-h-screen items-center justify-center p-6 ${bg}`}>
      <div className="w-full max-w-md">
        <StatePanel
          tone="loading"
          title="正在加载本地数据"
          description="岗位与配置保存在本机浏览器，不会上传到服务器。"
        />
      </div>
    </div>
  );
}
