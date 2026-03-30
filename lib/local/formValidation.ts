/** YYYY-MM-DD，空字符串视为无值 */
export function parseOptionalDate(value: string): { ok: true; value: string | undefined } | { ok: false; message: string } {
  const v = value.trim();
  if (!v) return { ok: true, value: undefined };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return { ok: false, message: "日期请使用 YYYY-MM-DD 格式" };
  const d = new Date(v + "T12:00:00");
  if (Number.isNaN(d.getTime())) return { ok: false, message: "日期无效" };
  return { ok: true, value: v };
}

export function validateRequired(text: string, label: string): string | null {
  if (!text.trim()) return `${label}为必填项`;
  return null;
}

/** 宽松 URL：有 http(s) 或常见域名格式 */
export function isPlausibleJobUrl(raw: string): boolean {
  const s = raw.trim();
  if (!s) return false;
  try {
    if (s.startsWith("http://") || s.startsWith("https://")) {
      new URL(s);
      return true;
    }
    // 允许用户省略协议
    new URL("https://" + s);
    return true;
  } catch {
    return false;
  }
}

export function normalizeUrl(raw: string): string {
  const s = raw.trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `https://${s}`;
}
