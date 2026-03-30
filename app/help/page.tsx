import Link from "next/link";
import { routes } from "@/lib/routes";

/** 轻量帮助页：承接原 Stitch 页脚 / 导航中的 # 死链，不改变其它页面布局 */
export default function HelpPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fc] p-6 font-body text-slate-900">
      <div className="mx-auto max-w-2xl space-y-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">ApplyPilot</p>
          <h1 className="mt-2 text-2xl font-black tracking-tight">帮助与说明</h1>
          <p className="mt-2 text-sm text-slate-600">
            当前版本侧重本地数据与 AI 工作台，以下条目为产品化占位说明，后续可替换为正式文档链接。
          </p>
        </div>
        <section id="product" className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">产品与数据</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            岗位、来源与追踪数据默认保存在本机浏览器（localStorage）。清除站点数据会一并清空，请定期自行备份重要内容。
          </p>
          <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
            <li>
              <Link className="font-medium text-primary hover:underline" href={routes.jobs}>
                岗位列表
              </Link>
              ：管理申请与归档、回收站
            </li>
            <li>
              <Link className="font-medium text-primary hover:underline" href={routes.resume}>
                我的简历
              </Link>
              ：维护全文与摘要，供 AI 模块引用
            </li>
            <li>
              <Link className="font-medium text-primary hover:underline" href={routes.sources}>
                来源管理
              </Link>
              ：配置渠道，无自动爬虫
            </li>
          </ul>
        </section>
        <section id="privacy" className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">隐私与安全</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            未登录模式下不会将简历同步到 ApplyPilot 服务器。若配置第三方 AI API，请自行查阅服务商条款，密钥仅用于本地运行环境。
          </p>
        </section>
        <section id="status" className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">功能状态</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            部分导航或设计稿中的外链尚未对接独立服务，统一跳转至本页，避免无效「#」链接。正式版可改为售后/状态页 URL。
          </p>
        </section>
        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link
            href={routes.dashboard}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-90"
          >
            返回仪表盘
          </Link>
          <Link href={routes.home} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">
            首页
          </Link>
        </div>
      </div>
    </div>
  );
}
