/**
 * 从粘贴的 JD 文本做极简启发式提取（非 AI）。
 * 第一行 → 岗位名；第二行 → 公司；其余 → JD 正文（地点可在导入页再填）。
 */
export function parseJdPaste(text: string): {
  title: string;
  company: string;
  location: string;
  jdRest: string;
} {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const title = lines[0] ?? "";
  const company = lines[1] ?? "";
  const jdRest = lines.slice(2).join("\n").trim();
  return { title, company, location: "", jdRest };
}
