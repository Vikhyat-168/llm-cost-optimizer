import { describe, expect, it } from "vitest";
import { newReportId, toPublicReport, type StoredReport } from "./report";
import { EMPTY_LINE } from "./schema";

describe("shareable report", () => {
  it("strips email, company and any other private field from the public version", () => {
    const row = {
      id: "abc12345",
      created_at: "2026-12-24T00:00:00Z",
      lines: [EMPTY_LINE],
      current_monthly: 100,
      optimised_monthly: 60,
      annual_savings: 480,
      email: "founder@example.com",
      company: "Acme",
    } as StoredReport;
    const text = JSON.stringify(toPublicReport(row));
    expect(text).not.toContain("founder@example.com");
    expect(text).not.toContain("Acme");
    expect(text).toContain("480");
  });

  it("makes URL-safe ids that do not repeat", () => {
    const ids = new Set(Array.from({ length: 200 }, () => newReportId()));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(id).toMatch(/^[A-Za-z0-9_-]{8}$/);
  });
});