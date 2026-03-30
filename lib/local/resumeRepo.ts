const STORAGE_KEY = "applypilot_resume_text_v1";
const SUMMARY_KEY = "applypilot_resume_summary_v1";

export function loadResumeText(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(STORAGE_KEY) ?? "";
}

export function saveResumeText(text: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, text);
}

/** 短摘要：供 Cover Letter / AI「背景」快速引用 */
export function loadResumeSummary(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(SUMMARY_KEY) ?? "";
}

export function saveResumeSummary(text: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SUMMARY_KEY, text);
}
