"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ApplicationPhase, JobDates, JobOrigin, JobRecord } from "@/lib/local/jobTypes";
import type { JobCategory, JobPriority } from "@/lib/mock/jobs";
import { createJobId, loadJobsFromStorage, saveJobsToStorage } from "@/lib/local/jobsRepo";

export type NewJobInput = {
  title: string;
  company: string;
  location: string;
  source: string;
  publishedAt?: string;
  deadlineLabel: string;
  deadlineMeta?: string;
  phase: ApplicationPhase;
  priority: JobPriority;
  category: JobCategory;
  matchPercent: number;
  jdText?: string;
  sourceId?: string;
  sourceUrl?: string;
  /** 默认 manual；CSV/粘贴/链接导入应显式传入 import */
  origin?: JobOrigin;
};

type JobsContextValue = {
  jobs: JobRecord[];
  hydrated: boolean;
  getJob: (id: string) => JobRecord | undefined;
  addJob: (input: NewJobInput) => JobRecord;
  updateJob: (id: string, patch: Partial<JobRecord>) => void;
  /** 软删除（可恢复） */
  deleteJob: (id: string) => void;
  /** 从回收站恢复 */
  restoreJob: (id: string) => void;
  /** 永久删除（用于回收站清空） */
  purgeJob: (id: string) => void;
  archiveJob: (id: string) => void;
  unarchiveJob: (id: string) => void;
  /** 抓取同步：整表替换（由服务端合并后回写） */
  setJobsFromSync: (next: JobRecord[]) => void;
};

const JobsContext = createContext<JobsContextValue | null>(null);

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function mergeDatesOnPhase(prev: JobRecord, nextPhase: ApplicationPhase): JobDates {
  const d = { ...prev.dates };
  if (nextPhase === "wishlist" && !d.wishlistedAt) d.wishlistedAt = todayStr();
  if (nextPhase === "applied" && !d.appliedAt) d.appliedAt = todayStr();
  if ((nextPhase === "interview" || nextPhase === "finalRound") && !d.interviewAt) d.interviewAt = todayStr();
  if (nextPhase === "rejected" && !d.rejectedAt) d.rejectedAt = todayStr();
  if (nextPhase === "offer" && !d.offerAt) d.offerAt = todayStr();
  return d;
}

export function JobsDataProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setJobs(loadJobsFromStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveJobsToStorage(jobs);
  }, [jobs, hydrated]);

  const getJob = useCallback((id: string) => jobs.find((j) => j.id === id), [jobs]);

  const addJob = useCallback((input: NewJobInput) => {
    const t = new Date().toISOString();
    const id = createJobId();
    const channelLabel = `来自: ${input.source}`;
    const rec: JobRecord = {
      id,
      title: input.title.trim(),
      company: input.company.trim(),
      location: input.location.trim(),
      source: input.source.trim(),
      channelLabel,
      priority: input.priority,
      category: input.category,
      deadlineLabel: input.deadlineLabel.trim(),
      deadlineMeta: input.deadlineMeta?.trim() || undefined,
      publishedAt: input.publishedAt?.trim() || undefined,
      matchPercent: input.matchPercent,
      jdText: input.jdText?.trim() || undefined,
      phase: input.phase,
      dates: {},
      archived: false,
      deletedAt: undefined,
      sourceId: input.sourceId,
      sourceUrl: input.sourceUrl?.trim() || undefined,
      createdAt: t,
      updatedAt: t,
      origin: input.origin ?? "manual",
    };
    rec.dates = mergeDatesOnPhase(rec, rec.phase);
    setJobs((prev) => [...prev, rec]);
    return rec;
  }, []);

  const updateJob = useCallback((id: string, patch: Partial<JobRecord>) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== id) return j;
        const mergedDates = { ...j.dates, ...patch.dates };
        let dates = mergedDates;
        if (patch.phase != null && patch.phase !== j.phase) {
          dates = mergeDatesOnPhase({ ...j, ...patch, dates: mergedDates }, patch.phase);
          if (patch.dates) dates = { ...dates, ...patch.dates };
        }
        return { ...j, ...patch, dates, updatedAt: new Date().toISOString() };
      }),
    );
  }, []);

  const deleteJob = useCallback((id: string) => {
    const t = new Date().toISOString();
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, deletedAt: t, updatedAt: t } : j)),
    );
  }, []);

  const restoreJob = useCallback((id: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id ? { ...j, deletedAt: undefined, updatedAt: new Date().toISOString() } : j,
      ),
    );
  }, []);

  const purgeJob = useCallback((id: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }, []);

  const archiveJob = useCallback((id: string) => {
    updateJob(id, { archived: true });
  }, [updateJob]);

  const unarchiveJob = useCallback((id: string) => {
    updateJob(id, { archived: false });
  }, [updateJob]);

  const setJobsFromSync = useCallback((next: JobRecord[]) => {
    setJobs(next);
  }, []);

  const value = useMemo(
    () => ({
      jobs,
      hydrated,
      getJob,
      addJob,
      updateJob,
      deleteJob,
      restoreJob,
      purgeJob,
      archiveJob,
      unarchiveJob,
      setJobsFromSync,
    }),
    [jobs, hydrated, getJob, addJob, updateJob, deleteJob, restoreJob, purgeJob, archiveJob, unarchiveJob, setJobsFromSync],
  );

  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
}

export function useJobs(): JobsContextValue {
  const ctx = useContext(JobsContext);
  if (!ctx) throw new Error("useJobs 必须在 JobsDataProvider 内使用");
  return ctx;
}

export function useJobsOptional(): JobsContextValue | null {
  return useContext(JobsContext);
}
