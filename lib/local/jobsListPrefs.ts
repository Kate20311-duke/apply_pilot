export type JobsListSortId = "updatedDesc" | "createdDesc" | "matchDesc" | "titleAsc";
export type JobsListViewId = "active" | "archived" | "trash";

export type JobsListPrefs = {
  query: string;
  category: string;
  city: string;
  priority: string;
  /** 按来源记录 id 筛选；“all” 为全部 */
  linkedSourceId: string;
  sort: JobsListSortId;
  view: JobsListViewId;
};

const KEY = "applypilot_jobs_ui_v1";

const defaultPrefs: JobsListPrefs = {
  query: "",
  category: "all",
  city: "all",
  priority: "all",
  linkedSourceId: "all",
  sort: "updatedDesc",
  view: "active",
};

export function loadJobsListPrefs(): JobsListPrefs {
  if (typeof window === "undefined") return defaultPrefs;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultPrefs;
    const p = JSON.parse(raw) as Partial<JobsListPrefs>;
    return {
      query: typeof p.query === "string" ? p.query : defaultPrefs.query,
      category: typeof p.category === "string" ? p.category : defaultPrefs.category,
      city: typeof p.city === "string" ? p.city : defaultPrefs.city,
      priority: typeof p.priority === "string" ? p.priority : defaultPrefs.priority,
      linkedSourceId: typeof p.linkedSourceId === "string" ? p.linkedSourceId : defaultPrefs.linkedSourceId,
      sort: (p.sort as JobsListSortId) && ["updatedDesc", "createdDesc", "matchDesc", "titleAsc"].includes(p.sort as string)
        ? (p.sort as JobsListSortId)
        : defaultPrefs.sort,
      view: (p.view as JobsListViewId) && ["active", "archived", "trash"].includes(p.view as string)
        ? (p.view as JobsListViewId)
        : defaultPrefs.view,
    };
  } catch {
    return defaultPrefs;
  }
}

export function saveJobsListPrefs(p: JobsListPrefs): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(p));
}
