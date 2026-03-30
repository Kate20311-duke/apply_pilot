import Link from "next/link";
import { routes } from "@/lib/routes";

/** 设计还原：design/stitch-export/stitch_ai_applypilot/首页/code.html */
export default function HomePage() {
  return (
    <div className="bg-background text-on-background antialiased selection:bg-primary/10 selection:text-primary">
      <nav className="fixed top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-200/50 bg-white/80 px-6 shadow-sm shadow-blue-900/5 backdrop-blur-md dark:border-slate-800/50 dark:bg-slate-950/80">
        <div className="flex items-center gap-8">
          <span className="text-xl font-bold tracking-tighter text-blue-700 dark:text-blue-500">ApplyPilot</span>
          <div className="hidden items-center gap-6 md:flex">
            <Link
              className="border-b-2 border-blue-600 font-sans text-sm font-semibold tracking-tight text-blue-700 dark:text-blue-400"
              href={`${routes.help}#product`}
            >
              功能
            </Link>
            <Link
              className="font-sans text-sm tracking-tight text-slate-500 transition-colors duration-200 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              href={`${routes.help}#status`}
            >
              价格
            </Link>
            <Link
              className="font-sans text-sm tracking-tight text-slate-500 transition-colors duration-200 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              href={`${routes.help}#product`}
            >
              关于我们
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined cursor-pointer rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-50">
            notifications
          </span>
          <div className="ml-2 flex items-center gap-3 border-l border-slate-200 pl-4">
            <Link href={routes.dashboard} className="text-sm font-medium text-slate-600 transition-colors hover:text-primary">
              登录
            </Link>
            <Link
              href={routes.dashboard}
              className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-on-primary shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
            >
              注册
            </Link>
            {/* TODO: 登录/注册仅为进入应用静态验收，无真实鉴权 */}
          </div>
        </div>
      </nav>
      <header className="relative overflow-hidden px-6 pt-32 pb-20">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-primary/5 blur-[120px]" />
          <div className="absolute right-[-10%] bottom-[-10%] h-[30%] w-[30%] rounded-full bg-secondary/10 blur-[100px]" />
        </div>
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-secondary-container/50 bg-secondary-container/30 px-3 py-1 text-xs font-medium text-secondary">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary" />
            </span>
            2.0 版本现已发布：集成 AI 简历分析
          </div>
          <h1 className="mb-6 text-5xl font-extrabold leading-[1.1] tracking-tight text-on-background md:text-7xl">
            追踪每一次申请，<br />
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">优化每一次投递</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg font-light leading-relaxed text-on-surface-variant md:text-xl">
            一个帮助你发现岗位、管理进度、提升申请质量的 AI 求职助手。让数据驱动你的职业跃迁。
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href={routes.dashboard}
              className="w-full rounded-xl bg-primary px-8 py-4 text-lg font-bold text-on-primary shadow-xl shadow-primary/25 transition-all hover:translate-y-[-2px] sm:w-auto"
            >
              开始免费使用
            </Link>
            <button
              type="button"
              className="w-full rounded-xl bg-surface-container-high px-8 py-4 text-lg font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-highest sm:w-auto"
              title="TODO: 演示视频未接入"
            >
              观看演示视频
            </button>
          </div>
        </div>
      </header>
      <section className="px-6 pb-24">
        <div className="relative mx-auto max-w-6xl">
          <div className="relative z-10 rounded-[2rem] border border-outline-variant/20 bg-surface-container-lowest p-2 shadow-2xl shadow-blue-900/10">
            <img
              alt="Dashboard Preview"
              className="h-auto w-full rounded-[1.75rem] shadow-inner"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBbjYvpt-TYXX908jqc49o08RhcAxXVvprmhxrePqBF9tjQy44t3tFtDLKPRpLk3Mq7C6mOtlmSJOHxGNU6JW7WLyZxqlW8b28pZxekvmvt89qxuEtkc_2swNEwYOk1TiIVJgml06WKxCZA5VY7Mf95mNN97oQxqj78AXknx-x3A0hLHkGP3VEAUm_OfUJcg3kukDROKl8UuXWOLWgta-qFYpChO7ljdlFq1n0EYH8qdvBr9EeQn-puFjKUSUOJO5N3-QCLMYpIEFvR"
            />
          </div>
          <div className="absolute -top-12 -right-12 -z-10 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 -z-10 h-64 w-64 rounded-full bg-secondary/10 blur-3xl" />
        </div>
        <div className="mt-16 text-center">
          <p className="mb-8 text-sm font-semibold uppercase tracking-widest text-slate-400">由数据驱动的求职者首选工具</p>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-50 contrast-125 grayscale md:gap-16">
            <span className="text-2xl font-black text-slate-900">LINKEDIN</span>
            <span className="text-2xl font-black text-slate-900">INDEED</span>
            <span className="text-2xl font-black text-slate-900">GLASSDOOR</span>
            <span className="text-2xl font-black text-slate-900">BOSS</span>
            <span className="text-2xl font-black text-slate-900">ZHILIAN</span>
          </div>
        </div>
      </section>
      <section className="bg-surface-container-low/50 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 max-w-2xl text-left">
            <h2 className="mb-4 text-3xl font-extrabold text-on-background md:text-4xl">告别手动记录，迎接智能求职</h2>
            <p className="text-lg text-on-surface-variant">通过 AI 深度集成，我们将繁杂的申请流程转化为清晰的数据闭环。</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-outline-variant/10 bg-surface-container-lowest p-8 shadow-sm transition-shadow group hover:shadow-md md:col-span-8">
              <div className="relative z-10 max-w-md">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <span className="material-symbols-outlined">sync</span>
                </div>
                <h3 className="mb-3 text-2xl font-bold">自动化岗位同步</h3>
                <p className="leading-relaxed text-on-surface-variant">
                  一键从 LinkedIn、Indeed、Glassdoor 等全球平台抓取岗位信息。自动填充公司详情、薪资范围和 JD 要求，彻底告别复制粘贴。
                </p>
              </div>
              <div className="absolute bottom-0 right-0 w-1/2 translate-x-8 translate-y-8 opacity-20 transition-opacity group-hover:opacity-40">
                <span className="material-symbols-outlined text-[12rem]">terminal</span>
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-[2rem] bg-primary p-8 text-on-primary shadow-xl shadow-primary/20 md:col-span-4">
              <div>
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                  <span className="material-symbols-outlined">ads_click</span>
                </div>
                <h3 className="mb-3 text-2xl font-bold">智能申请追踪</h3>
                <p className="leading-relaxed text-primary-fixed-dim">
                  可视化的看板管理。AI 会根据面试邀请和反馈，自动移动你的申请状态，确保每个机会都在掌控之中。
                </p>
              </div>
              <div className="mt-8 flex gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[10px]">Ready</div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[10px]">Sent</div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/40 text-[10px] text-primary">Interv</div>
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-[2rem] border border-outline-variant/10 bg-surface-container-highest p-8 md:col-span-4">
              <div>
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <span className="material-symbols-outlined">magic_button</span>
                </div>
                <h3 className="mb-3 text-2xl font-bold">AI 简历匹配</h3>
                <p className="leading-relaxed text-on-surface-variant">
                  深度分析职位描述 (JD)，为你的简历提供关键词优化建议，显著提高通过 ATS 筛选的概率。
                </p>
              </div>
              <button type="button" className="group mt-6 flex items-center gap-1 text-sm font-bold text-secondary">
                立即匹配 <span className="material-symbols-outlined transition-transform group-hover:translate-x-1">arrow_forward</span>
              </button>
            </div>
            <div className="flex flex-col items-center gap-8 overflow-hidden rounded-[2rem] border border-outline-variant/10 bg-surface-container-lowest p-8 shadow-sm md:col-span-8 md:flex-row">
              <div className="flex-1">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-tertiary-container/10 text-tertiary-container">
                  <span className="material-symbols-outlined">bar_chart</span>
                </div>
                <h3 className="mb-3 text-2xl font-bold">求职数据可视化</h3>
                <p className="leading-relaxed text-on-surface-variant">
                  多维度的胜率洞察。通过图表分析你的投递时间点、行业偏向及转化率，帮你找出成功背后的真实规律。
                </p>
              </div>
              <div className="flex-1 w-full rounded-2xl border border-outline-variant/10 bg-surface p-4">
                <div className="mb-3 h-4 w-full rounded-full bg-primary/10">
                  <div className="h-full rounded-full bg-primary" style={{ width: "65%" }} />
                </div>
                <div className="mb-3 h-4 w-full rounded-full bg-secondary/10">
                  <div className="h-full rounded-full bg-secondary" style={{ width: "42%" }} />
                </div>
                <div className="h-4 w-full rounded-full bg-tertiary-container/10">
                  <div className="h-full rounded-full bg-tertiary-container" style={{ width: "88%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="px-6 py-24 text-center">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[3rem] bg-slate-900 p-12 md:p-20">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent" />
          <div className="relative z-10">
            <h2 className="mb-6 text-3xl font-extrabold text-white md:text-5xl">准备好开启高效求职之旅了吗？</h2>
            <p className="mx-auto mb-10 max-w-xl text-lg text-slate-400">
              加入 50,000+ 正在使用 ApplyPilot 的求职者，在更短的时间内拿到心仪的 Offer。
            </p>
            <Link
              href={routes.dashboard}
              className="inline-block rounded-xl bg-white px-10 py-4 text-lg font-bold text-slate-900 shadow-xl shadow-white/5 transition-all hover:scale-105 active:scale-95"
            >
              立即注册并免费开始
            </Link>
            <p className="mt-6 text-sm text-slate-500">无需信用卡。永久免费版包含核心功能。</p>
          </div>
        </div>
      </section>
      <footer className="border-t border-slate-100 bg-slate-50 dark:border-slate-900 dark:bg-slate-950">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 px-6 py-16">
          <div className="flex w-full flex-col justify-between gap-8 border-b border-slate-200/50 pb-12 md:flex-row">
            <div className="max-w-xs">
              <span className="mb-4 block text-2xl font-black tracking-tighter text-slate-900">ApplyPilot</span>
              <p className="text-sm leading-relaxed text-slate-500">让 AI 成为你求职路上的领航员，把复杂留给我们，把时间留给成长。</p>
            </div>
            <div className="grid grid-cols-2 gap-12 md:grid-cols-4">
              <div className="flex flex-col gap-4">
                <span className="text-sm font-bold text-slate-900">产品</span>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.jobs}>
                  岗位列表
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.resume}>
                  我的简历
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.dashboard}>
                  仪表盘
                </Link>
              </div>
              <div className="flex flex-col gap-4">
                <span className="text-sm font-bold text-slate-900">资源</span>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.help}>
                  求职与数据说明
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.sources}>
                  来源管理
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.tracking}>
                  申请追踪
                </Link>
              </div>
              <div className="flex flex-col gap-4">
                <span className="text-sm font-bold text-slate-900">公司</span>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={`${routes.help}#product`}>
                  关于我们
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={`${routes.help}#status`}>
                  功能状态
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.analytics}>
                  数据统计
                </Link>
              </div>
              <div className="flex flex-col gap-4">
                <span className="text-sm font-bold text-slate-900">支持</span>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.help}>
                  帮助中心
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={`${routes.help}#privacy`}>
                  隐私说明
                </Link>
                <Link className="text-sm text-slate-500 transition-colors hover:text-primary" href={routes.jobsImport}>
                  导入岗位
                </Link>
              </div>
            </div>
          </div>
          <div className="flex w-full flex-col items-center justify-between gap-4 text-xs font-normal tracking-wide text-slate-400 dark:text-slate-600 md:flex-row">
            <div className="flex gap-6">
              <Link className="text-slate-400 transition-colors hover:text-slate-600" href={`${routes.help}#product`}>
                关于我们
              </Link>
              <Link className="text-slate-400 transition-colors hover:text-slate-600" href={routes.help}>
                服务条款
              </Link>
              <Link className="text-slate-400 transition-colors hover:text-slate-600" href={`${routes.help}#privacy`}>
                隐私政策
              </Link>
              <Link className="text-slate-400 transition-colors hover:text-slate-600" href={routes.help}>
                联系支持
              </Link>
            </div>
            <p>© 2024 ApplyPilot AI. 保留所有权利。</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
