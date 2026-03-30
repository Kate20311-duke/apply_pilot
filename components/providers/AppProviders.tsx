"use client";

import { JobsDataProvider } from "./JobsDataProvider";
import { SourcesDataProvider } from "./SourcesDataProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SourcesDataProvider>
      <JobsDataProvider>{children}</JobsDataProvider>
    </SourcesDataProvider>
  );
}
