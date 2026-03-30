export type JobStatus = "wishlist" | "toApply" | "applied" | "interview" | "offer";

export type JobPriority = "high" | "medium" | "low";

export type JobCategory = "tech" | "product" | "design" | "other";

export interface JobItem {
  id: string;
  title: string;
  company: string;
  location: string;
  source: string;
  channelLabel: string;
  logoUrl?: string;
  channelIconUrl?: string;
  status: JobStatus;
  priority: JobPriority;
  category: JobCategory;
  deadlineLabel: string;
  deadlineMeta?: string;
  matchPercent: number;
  matchLabel?: string;
  badge?: string;
}

/** 岗位列表页用的主列表（与 Stitch 表格内容对应） */
export const jobsTableMock: JobItem[] = [
  {
    id: "tencent-pm",
    title: "产品经理",
    company: "腾讯",
    location: "深圳",
    source: "官网投递",
    channelLabel: "来自: 官网投递",
    logoUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCxYNpGmHsQP4kzCFb3QGJpWcMXBj87MeY6JjQJQlR_hw3ey_TPrkZpvSvydcMteTosFXPFbu8m2b1TSQu3J0s2lFbPr3lygffLuqT8qPYEmHiXxMyBi55trxJ2xLbuHkkYIWrKrwJE1_lgxQPAthJk5Svs-cuAWWK0l-k18pPXfbkXQCrWM3hK7E0GzanYQtWBGUiTJvT0O719M2mwWxb-Q0b-thzTzjzeRupetmkXYjuHAGw-agAQpi0AqYi16U_7WXoIPcZ4ZDIx",
    status: "interview",
    priority: "high",
    category: "product",
    deadlineLabel: "11-20 (明天)",
    deadlineMeta: "紧急处理",
    matchPercent: 92,
    badge: "面试中",
  },
  {
    id: "google-se",
    title: "Software Engineer",
    company: "Google",
    location: "上海",
    source: "LinkedIn",
    channelLabel: "来自: LinkedIn",
    logoUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA8WT-VEhevDFnEM88kn_FKJ8wAxOEzPJDgFLgRjnLnS3n7l06sIlbiaT24ERE7Qp1IS2dUtCwaGTTI8r1LSQd447daJ-LbVTfjhTJTjKwk44Z6RegNDK7o92TLVopF_N_2OI9MZb_-HppH1WvTNIKHlHg4HMrLtLf9rIH9J1kP4EmpAUhnavY5B_akFcg2DSBMKal6ziZqYzT0ZZ8wc1S8bp184vSpD0urY_BVOjVUnYO358y6kLvKGKGL1GkPRzpED-52ozGlh41M",
    channelIconUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDcRFydST1NMYr3qnXsIJ4kK8tWNUpuzZHS-Of7CLYdi9QBHEZ6ue7c7GkVAIhgVnvWqQtb4YgRYEqx8BXD74ouAK9hp889g2zXjtfq0wH8xIki9XQ3nor4nLRoYymtdz-uRNvB6HkejmaSIJ5TT4rgSfYTzcVtdUYiWkcPLB0vvYyyhNSl8uxBMt_JOFryAgyU-efvNyDT1RA4OfMkSxnd9mPBoGTKU7-8eRlkmHAq0XoI_yTqH1HB8JRq1urJ5iCnSnJpGUgGRDOL",
    status: "applied",
    priority: "medium",
    category: "tech",
    deadlineLabel: "12-05 (15天后)",
    matchPercent: 85,
  },
  {
    id: "bytedance-da",
    title: "数据分析师",
    company: "字节跳动",
    location: "北京",
    source: "直聘网",
    channelLabel: "来自: 直聘网",
    logoUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDmfIgsKJnBJjnREHLbUhroREkVMI-6Pmn4DwDPosrdfhe5ZOHs2bpgm9WQa43aUYynddHhBFBQ4x65lAtRPvHSJKZWdjGfFITaXX2BeZU00JNhCOp7Uq1K-HyBsW3IDNkFCyb6NiJosR9LH2KnYmWSIK_CUQzKTY_x3ha-oQG-pt3P32KcporQ-b-m6NQaimwd0-79t19Od2FRXFPQsmYRUbIYFwwgeo7WCFSEjnQw1HGdXJrFBkKKAmWsZ0XydCzS_P2MO0qmr_1X",
    status: "wishlist",
    priority: "high",
    category: "tech",
    deadlineLabel: "12-20 (30天后)",
    matchPercent: 78,
    badge: "已收藏",
  },
  {
    id: "alibaba-fe",
    title: "前端开发专家",
    company: "阿里巴巴",
    location: "杭州",
    source: "内部内推",
    channelLabel: "来自: 内部内推",
    logoUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCvfXwlDe3bsY2Qn1T46MEsEjKC8-PmAGiduQrFjGo2Q04Jw0cHHmzFS2hvrYZqig1vfzpkA1-7GU6Xqgg8Xcb1PU9nMmzbrnoOf2rGg_bU_Q54PDiv0gR-93wzXGwwK-gm0X9QIrBGkvsAIbem4-5gWEkfNCvlGJTx5fcEVHNdU-PugTZpFm86FidTD2_YdlPLMznV6oDFPq1c2Ycc-uVcJMIBrjqbSHj12rae8pAyTm8App6IsNDxY11fyLtBLHU85zpHvnz9hp1C",
    status: "applied",
    priority: "low",
    category: "tech",
    deadlineLabel: "11-21 (2天后)",
    matchPercent: 89,
    badge: "流程中",
  },
];

/** 与 lib/mock/tracking.ts 中 board 分布一致（仅保留 id 列表便于其它模块引用） */
export const trackingColumnsMock = {
  wishlist: ["bytedance-da"],
  toApply: ["alibaba-fe"],
  applied: ["google-se"],
  interview: ["tencent-pm"],
  offer: [] as string[],
};

