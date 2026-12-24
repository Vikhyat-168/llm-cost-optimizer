import { describe, expect, it } from "vitest";
import { leadSchema } from "./lead";

const good = { reportId: "abc12345", email: "Founder@Example.com" };

describe("lead validation", () => {
  it("accepts an email only and lowercases it", () => {
    const r = leadSchema.safeParse(good);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe("founder@example.com");
  });

  it("rejects a malformed email", () => {
    expect(leadSchema.safeParse({ ...good, email: "not-an-email" }).success).toBe(false);
  });

  it("rejects a report id that is not the expected shape", () => {
    expect(leadSchema.safeParse({ ...good, reportId: "../etc" }).success).toBe(false);
  });

  it("rejects over-long text fields", () => {
    expect(leadSchema.safeParse({ ...good, company: "x".repeat(101) }).success).toBe(false);
  });
});