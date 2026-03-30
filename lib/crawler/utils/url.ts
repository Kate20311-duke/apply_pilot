/**
 * 从用户填写的 baseUrl 或纯 token 解析 Greenhouse board_token。
 * 支持：boards.greenhouse.io/{token}、job-boards.greenhouse.io/{token}、纯 token。
 */
export function parseGreenhouseBoardToken(input: string | undefined): string | null {
  if (!input || !input.trim()) return null;
  const s = input.trim();
  try {
    if (/^https?:\/\//i.test(s)) {
      const u = new URL(s);
      const path = u.pathname.replace(/\/+$/, "");
      const parts = path.split("/").filter(Boolean);
      // boards.greenhouse.io/<token> [/ ...]
      if (u.hostname.includes("greenhouse.io") && parts.length >= 1) {
        return parts[parts.length - 1] || null;
      }
      return null;
    }
    if (/^[a-z0-9_-]+$/i.test(s) && s.length >= 2 && s.length < 120) return s;
  } catch {
    return null;
  }
  return null;
}
