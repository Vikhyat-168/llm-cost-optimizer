import { getDb } from "./db";
import { toPublicReport, type PublicReport, type StoredReport } from "./report";
import { workloadSchema } from "./schema";

/** Loads a report for the public page. Returns null for bad ids, missing rows or corrupt data. */
export async function getPublicReport(id: string): Promise<PublicReport | null> {
  if (!/^[A-Za-z0-9_-]{8}$/.test(id)) return null;
  try {
    const { data, error } = await getDb()
      .from("reports")
      .select("id, created_at, lines, current_monthly, optimised_monthly, annual_savings")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    const row = data as StoredReport;
    if (!workloadSchema.safeParse({ lines: row.lines }).success) return null;
    return toPublicReport(row);
  } catch {
    return null;
  }
}