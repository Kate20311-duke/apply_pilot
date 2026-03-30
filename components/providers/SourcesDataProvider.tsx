"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { KeywordMatchMode, SourceRecord, SourceKind } from "@/lib/local/sourceTypes";
import { createSourceId, loadSourcesFromStorage, saveSourcesToStorage } from "@/lib/local/sourcesRepo";

export type SourcesContextValue = {
  sources: SourceRecord[];
  hydrated: boolean;
  getSource: (id: string) => SourceRecord | undefined;
  addSource: (input: {
    name: string;
    kind: SourceKind;
    baseUrl?: string;
    searchKeywords?: string[];
    keywordMatchMode?: KeywordMatchMode;
  }) => SourceRecord;
  updateSource: (id: string, patch: Partial<SourceRecord>) => void;
  removeSource: (id: string) => void;
  /** 无爬虫时的占位：记录同步时间与成功/失败 */
  recordMockSync: (id: string, ok: boolean) => void;
};

const SourcesContext = createContext<SourcesContextValue | null>(null);

export function SourcesDataProvider({ children }: { children: React.ReactNode }) {
  const [sources, setSources] = useState<SourceRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSources(loadSourcesFromStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSourcesToStorage(sources);
  }, [sources, hydrated]);

  const getSource = useCallback((id: string) => sources.find((s) => s.id === id), [sources]);

  const addSource = useCallback(
    (input: {
      name: string;
      kind: SourceKind;
      baseUrl?: string;
      searchKeywords?: string[];
      keywordMatchMode?: KeywordMatchMode;
    }) => {
      const t = new Date().toISOString();
      const rec: SourceRecord = {
        id: createSourceId(),
        name: input.name.trim(),
        kind: input.kind,
        baseUrl: input.baseUrl?.trim() || undefined,
        searchKeywords: input.searchKeywords?.length ? input.searchKeywords : undefined,
        keywordMatchMode: input.keywordMatchMode,
        enabled: true,
        lastSyncStatus: "never",
        createdAt: t,
        updatedAt: t,
      };
      setSources((prev) => [...prev, rec]);
      return rec;
    },
    [],
  );

  const updateSource = useCallback((id: string, patch: Partial<SourceRecord>) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s)),
    );
  }, []);

  const removeSource = useCallback((id: string) => {
    setSources((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const recordMockSync = useCallback(
    (id: string, ok: boolean) => {
      const t = new Date().toISOString();
      setSources((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                lastSyncAt: t,
                lastSyncStatus: ok ? "ok" : "fail",
                updatedAt: t,
              }
            : s,
        ),
      );
    },
    [],
  );

  const value = useMemo(
    () => ({
      sources,
      hydrated,
      getSource,
      addSource,
      updateSource,
      removeSource,
      recordMockSync,
    }),
    [sources, hydrated, getSource, addSource, updateSource, removeSource, recordMockSync],
  );

  return <SourcesContext.Provider value={value}>{children}</SourcesContext.Provider>;
}

export function useSources(): SourcesContextValue {
  const ctx = useContext(SourcesContext);
  if (!ctx) throw new Error("useSources 必须在 SourcesDataProvider 内使用");
  return ctx;
}
