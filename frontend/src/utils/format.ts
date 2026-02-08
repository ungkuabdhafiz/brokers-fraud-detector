import type { Severity } from "../state/types";

export function fmtPct(n: number) {
  return `${Math.round(n)}%`;
}

export function fmtMoney(currency: "RM" | "USD", amount: number) {
  const rounded = Math.round(amount);
  return `${currency} ${rounded.toLocaleString()}`;
}

export function fmtShortTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function riskLabel(risk: number) {
  if (risk >= 85) return "Critical";
  if (risk >= 70) return "High";
  if (risk >= 45) return "Medium";
  return "Low";
}

export function severityFromRisk(risk: number): Severity {
  if (risk >= 85) return "critical";
  if (risk >= 70) return "high";
  if (risk >= 45) return "medium";
  return "low";
}
