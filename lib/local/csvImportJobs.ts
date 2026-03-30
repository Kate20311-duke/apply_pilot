import type { ApplicationPhase } from "./jobTypes";
import { PHASE_OPTIONS } from "./jobTypes";
import type { JobCategory, JobPriority } from "@/lib/mock/jobs";

const PHASE_SET = new Set<ApplicationPhase>(PHASE_OPTIONS.map((p) => p.value));
const PRIORITY_SET = new Set<JobPriority>(["high", "medium", "low"]);
const CATEGORY_SET = new Set<JobCategory>(["tech", "product", "design", "other"]);

export type CsvJobRow = {
  title: string;
  company: string;
  location: string;
  source: string;
  phase: ApplicationPhase;
  priority: JobPriority;
  category: JobCategory;
  deadlineLabel: string;
  publishedAt?: string;
  jdText?: string;
  sourceUrl?: string;
};

const HEADER_ALIASES: Record<string, keyof CsvJobRow> = {
  title: "title",
  岗位: "title",
  职位: "title",
  company: "company",
  公司: "company",
  location: "location",
  地点: "location",
  source: "source",
  来源: "source",
  phase: "phase",
  状态: "phase",
  priority: "priority",
  优先级: "priority",
  category: "category",
  分类: "category",
  deadlinelabel: "deadlineLabel",
  截止: "deadlineLabel",
  publishedat: "publishedAt",
  发布: "publishedAt",
  jd: "jdText",
  jdtext: "jdText",
  描述: "jdText",
  sourceurl: "sourceUrl",
  链接: "sourceUrl",
};

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/\s/g, "");
}

function parseLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      inQ = !inQ;
      continue;
    }
    if (!inQ && c === ",") {
      result.push(cur);
      cur = "";
      continue;
    }
    cur += c;
  }
  result.push(cur);
  return result.map((s) => s.trim());
}

export function parseJobsCsv(content: string): { rows: CsvJobRow[]; errors: string[] } {
  const errors: string[] = [];
  const lines = content.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) {
    errors.push("CSV 至少需要表头一行与数据一行");
    return { rows: [], errors };
  }
  const headers = parseLine(lines[0]).map(normalizeHeader);
  const keys = headers.map((h) => HEADER_ALIASES[h] ?? null);

  if (!keys.some((k) => k === "title") || !keys.some((k) => k === "company")) {
    errors.push("表头需包含 title/岗位 与 company/公司 列");
  }

  const rows: CsvJobRow[] = [];
  for (let li = 1; li < lines.length; li++) {
    const cells = parseLine(lines[li]);
    const row: Partial<CsvJobRow> = {};
    keys.forEach((key, i) => {
      if (!key) return;
      const v = cells[i]?.trim() ?? "";
      (row as Record<string, string>)[key] = v;
    });
    const title = row.title?.trim() ?? "";
    const company = row.company?.trim() ?? "";
    if (!title || !company) {
      errors.push(`第 ${li + 1} 行：缺少岗位名称或公司，已跳过`);
      continue;
    }
    const ph = (row.phase as ApplicationPhase) || "toApply";
    const pr = (row.priority as JobPriority) || "medium";
    const cat = (row.category as JobCategory) || "other";
    rows.push({
      title,
      company,
      location: row.location?.trim() || "—",
      source: row.source?.trim() || "CSV 导入",
      phase: PHASE_SET.has(ph) ? ph : "toApply",
      priority: PRIORITY_SET.has(pr) ? pr : "medium",
      category: CATEGORY_SET.has(cat) ? cat : "other",
      deadlineLabel: row.deadlineLabel?.trim() || "待定",
      publishedAt: row.publishedAt?.trim() || undefined,
      jdText: row.jdText?.trim() || undefined,
      sourceUrl: row.sourceUrl?.trim() || undefined,
    });
  }

  return { rows, errors };
}
