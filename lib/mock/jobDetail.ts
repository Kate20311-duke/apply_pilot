import type { JobItem } from "./jobs";
import { jobsTableMock } from "./jobs";

export interface JobDetailMock {
  job: JobItem;
  workbench: {
    title: string;
    company: string;
    location: string;
    sourceLabel: string;
    jd: {
      responsibilities: string[];
      keywords: string[];
      bonusKeywords: string[];
    };
    match: {
      scorePercent: number;
      strengths: string[];
      risks: string[];
      strategyAdvice: string;
    };
    outputs: {
      bulletOriginal: string;
      bulletRefined: string;
      coverLetterPreview: string;
      interviewPredictions: Array<{ q: string; hint: string }>;
    };
  };
}

function mustGetJob(id: string): JobItem {
  const found = jobsTableMock.find((j) => j.id === id) ?? jobsTableMock[0];
  return found;
}

export const jobDetailMockById: Record<string, JobDetailMock> = {
  demo: {
    job: mustGetJob("tencent-pm"),
    workbench: {
      title: "高级产品设计师 (AI 方向)",
      company: "ByteDance",
      location: "上海 · 杨浦",
      sourceLabel: "LinkedIn 来源",
      jd: {
        responsibilities: [
          "AI 生产力工具核心链路设计，提示词工程。",
          "探索非线性 UI 与生成式交互可能性。",
          "构建并维护 AI 组件库规范。",
        ],
        keywords: ["LLM 原理", "RAG 框架", "Figma Variants", "多模态交互"],
        bonusKeywords: ["加分：SaaS 成功案例"],
      },
      match: {
        scorePercent: 92,
        strengths: ["5年+ 工具类设计经验", "完备的设计系统实操背景"],
        risks: ["RAG 框架技术理解未在简历体现", "缺少针对“AI 幻觉”的交互方案说明"],
        strategyAdvice:
          "优先强化简历中关于‘动态组件库’与‘提示词引导系统’的部分，这是抵消技术理解缺失的最佳路径。",
      },
      outputs: {
        bulletOriginal: "负责设计系统的维护和组件更新。",
        bulletRefined:
          "主导构建了基于 Figma Variants 的 AI 专属动态组件库，支持生成式 UI 的非线性反馈交互，将产品交互响应感提升 40%。",
        coverLetterPreview:
          "尊敬的招聘经理：\n\n我对字节跳动的高级产品设计师岗位非常感兴趣。我曾在多个 SaaS 项目中成功落地 AI 赋能功能，对于 RAG 框架下的生产力工具有深刻理解...",
        interviewPredictions: [
          { q: "如何定义 AI 产品的“愉悦感”交互？", hint: "侧重于 LLM 响应时长的视觉占位与心理安慰策略。" },
          { q: "请结合 RAG 谈谈数据隐私与体验的平衡。", hint: "考察点：JD 提到的算法配合与数据反馈优化。" },
        ],
      },
    },
  },
  "tencent-pm": {
    job: mustGetJob("tencent-pm"),
    workbench: {
      title: "产品经理",
      company: "腾讯",
      location: "深圳",
      sourceLabel: "来自: 官网投递",
      jd: {
        responsibilities: ["负责核心功能规划与迭代。", "跨团队协作推进落地。", "数据分析与增长策略。"],
        keywords: ["用户研究", "数据分析", "需求拆解", "增长策略"],
        bonusKeywords: ["加分：AI 产品经验"],
      },
      match: {
        scorePercent: 92,
        strengths: ["项目经验贴合", "跨部门推进能力强"],
        risks: ["缺少量化结果", "竞品分析不足"],
        strategyAdvice: "优先补齐关键项目的量化指标与增长闭环叙述。",
      },
      outputs: {
        bulletOriginal: "负责产品需求分析与迭代。",
        bulletRefined: "主导关键链路改版并通过 A/B 验证，使转化率提升 12%，同时将关键流程时延降低 25%。",
        coverLetterPreview:
          "尊敬的招聘经理：\n\n我对贵司产品经理岗位非常感兴趣。我擅长从业务目标出发，通过数据与用户洞察驱动迭代，并能在跨团队协作中快速推进落地...",
        interviewPredictions: [
          { q: "你如何定义一个需求是否值得做？", hint: "从目标、约束、收益与验证路径回答。" },
          { q: "讲一个你推动跨团队项目落地的例子。", hint: "强调对齐机制与里程碑管理。" },
        ],
      },
    },
  },
};

export function getJobDetailMock(jobId: string): JobDetailMock {
  return jobDetailMockById[jobId] ?? jobDetailMockById.demo;
}

