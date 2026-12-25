import { describe, expect, it, vi } from "vitest";

vi.mock("./db", () => ({
  getDb: () => {
    throw new Error("database down");
  },
}));

import { allow, ipKey } from "./limitsDb";

describe("database-backed limits", () => {
  it("falls back to the in-memory limiter when the database is unreachable", async () => {
    expect(await allow("k", 60, 5, () => true)).toBe(true);
    expect(await allow("k", 60, 5, () => false)).toBe(false);
  });

  it("never puts the raw IP address in the stored key", () => {
    const key = ipKey("intake", "203.0.113.7");
    expect(key).not.toContain("203.0.113.7");
    expect(key.startsWith("intake:")).toBe(true);
  });
});