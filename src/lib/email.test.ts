import { describe, expect, it } from "vitest";
import { buildReportEmail } from "./email";

describe("report email", () => {
  it("contains the report link and a subject", () => {
    const { subject, html } = buildReportEmail("https://example.com/r/abc12345");
    expect(subject).toContain("report");
    expect(html).toContain("https://example.com/r/abc12345");
  });
});