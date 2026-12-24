import { randomBytes } from "node:crypto";
import type { LineInput } from "./schema";

export interface StoredReport {
  id: string;
  created_at: string;
  lines: LineInput[];
  current_monthly: number;
  optimised_monthly: number;
  annual_savings: number;
}

export interface PublicReport {
  id: string;
  lines: LineInput[];
  currentMonthly: number;
  optimisedMonthly: number;
  annualSavings: number;
}

/** 8 random URL-safe characters: short enough to share, too many combinations to guess. */
export function newReportId(): string {
  return randomBytes(6).toString("base64url");
}

/** Copies only public fields. Anything else on the object (email, company, role) is dropped. */
export function toPublicReport(row: StoredReport): PublicReport {
  return {
    id: row.id,
    lines: row.lines,
    currentMonthly: Number(row.current_monthly),
    optimisedMonthly: Number(row.optimised_monthly),
    annualSavings: Number(row.annual_savings),
  };
}