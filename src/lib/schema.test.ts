import { describe, expect, it } from "vitest";
import { EMPTY_LINE, workloadSchema } from "./schema";

describe("workload schema (also validates LLM intake output)", () => {
  it("accepts a valid workload", () => {
    const result = workloadSchema.safeParse({ lines: [EMPTY_LINE] });
    expect(result.success).toBe(true);
  });

  it("rejects a model id that is not in our model list", () => {
    const result = workloadSchema.safeParse({
      lines: [{ ...EMPTY_LINE, modelId: "gpt-9-imaginary" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects shares outside 0 to 1 and non-positive volumes", () => {
    expect(
      workloadSchema.safeParse({ lines: [{ ...EMPTY_LINE, cachedPrefixShare: 1.5 }] }).success,
    ).toBe(false);
    expect(
      workloadSchema.safeParse({ lines: [{ ...EMPTY_LINE, requestsPerMonth: 0 }] }).success,
    ).toBe(false);
  });

  it("rejects an empty workload and a response with the wrong shape", () => {
    expect(workloadSchema.safeParse({ lines: [] }).success).toBe(false);
    expect(workloadSchema.safeParse({ answer: "40k chats a month" }).success).toBe(false);
  });
});