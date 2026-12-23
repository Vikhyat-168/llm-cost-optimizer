import { describe, expect, it } from "vitest";
import { createDailyCap, createRateLimiter } from "./limits";

describe("abuse limits", () => {
  it("blocks an IP after its quota and allows it again once the window passes", () => {
    let t = 0;
    const allow = createRateLimiter(2, 1000, () => t);
    expect(allow("1.1.1.1")).toBe(true);
    expect(allow("1.1.1.1")).toBe(true);
    expect(allow("1.1.1.1")).toBe(false);
    expect(allow("2.2.2.2")).toBe(true); // other IPs are unaffected
    t = 1500;
    expect(allow("1.1.1.1")).toBe(true);
  });

  it("stops after the daily cap and resets on the next UTC day", () => {
    let t = 0;
    const take = createDailyCap(2, () => t);
    expect(take()).toBe(true);
    expect(take()).toBe(true);
    expect(take()).toBe(false);
    t = 86_400_000;
    expect(take()).toBe(true);
  });
});