import React, { createContext, useContext, useMemo, useState } from "react";
import type { Alert, Case } from "./types";
import { buildMock } from "./mockData";

type DataState = {
  alerts: Alert[];
  cases: Case[];
  getCaseById: (id: string) => Case | undefined;
  getAlerts: (q: { search?: string; minRisk?: number }) => Alert[];
  markCaseReviewed: (id: string) => void;
  reviewedCaseIds: Set<string>;
};

const Ctx = createContext<DataState | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const seed = useMemo(() => buildMock(), []);
  const [reviewedCaseIds, setReviewed] = useState<Set<string>>(new Set());

  const value: DataState = {
    alerts: seed.alerts,
    cases: seed.cases,
    reviewedCaseIds,
    getCaseById: (id) => seed.cases.find((c) => c.id === id),
    getAlerts: ({ search, minRisk }) => {
      const s = (search ?? "").trim().toLowerCase();
      const r = minRisk ?? 0;
      return seed.alerts.filter((a) => {
        const matchesSearch =
          !s ||
          a.caseId.toLowerCase().includes(s) ||
          a.accountId.toLowerCase().includes(s) ||
          a.accountName.toLowerCase().includes(s) ||
          a.fraudType.toLowerCase().includes(s) ||
          a.primarySignal.toLowerCase().includes(s);

        return matchesSearch && a.risk >= r;
      });
    },
    markCaseReviewed: (id) => {
      setReviewed((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    }
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
