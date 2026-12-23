import { describe, expect, it } from "vitest";
import { analyzeLine, analyzeWorkload, ASSUMPTIONS, type WorkloadLine } from "./engine";
import { getModel } from "./models";

const base: WorkloadLine = {
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
};

describe("cost engine", () => {
  it("computes current monthly cost from per-million-token prices", () => {
    // (1000 * $8 + 500 * $40) / 1M = $0.028 per request, times 1000 requests
    expect(analyzeLine(base).currentCost).toBeCloseTo(28, 6);
  });

  it("never downgrades a 'must stay frontier' line below tier 1", () => {
    const r = analyzeLine({ ...base, modelId: "claude-fable-5.2", quality: "frontier" });
    expect(r.plan.kind).toBe("downgrade");
    for (const s of r.plan.segments) {
      expect(getModel(s.modelId).tiers.general).toBe(1);
    }
  });

  it("never recommends an unrated model for 'good enough is fine'", () => {
    const r = analyzeLine(base);
    for (const s of r.plan.segments) {
      expect(getModel(s.modelId).tiers.general).not.toBeNull();
    }
  });

  it("does not invent downgrade savings when the line is already on the cheapest model", () => {
    const r = analyzeLine({ ...base, modelId: "mistral-5-nano", quality: "cheapest" });
    expect(r.plan.kind).toBe("keep");
    expect(r.levers.downgrade).toBe(0);
    expect(r.levers.routing).toBe(0);
    expect(r.levers.caching).toBe(0);
    expect(r.levers.batch).toBe(0);
    // Only Meterline's flat 20% remains
    expect(r.levers.committed).toBeCloseTo(r.currentCost * ASSUMPTIONS.committedDiscount, 6);
  });

  it("does not double-count: caching is priced on the recommended model, and levers sum to total savings", () => {
    const line: WorkloadLine = {
      ...base,
      modelId: "claude-fable-5.2",
      requestsPerMonth: 10000,
      inputTokens: 2000,
      outputTokens: 500,
      cachedPrefixShare: 0.8,
    };
    const r = analyzeLine(line);
    expect(r.plan.segments[0].modelId).not.toBe("claude-fable-5.2");

    // What caching would "save" if we wrongly priced it on the model we are replacing
    const fable = getModel("claude-fable-5.2");
    const prefix = line.inputTokens * line.cachedPrefixShare;
    const h = ASSUMPTIONS.cacheHitRate;
    const naive =
      (line.requestsPerMonth *
        prefix *
        (fable.input - (h * fable.cachedInput + (1 - h) * (fable.cacheWrite ?? fable.input)))) /
      1_000_000;
    expect(r.levers.caching).toBeLessThan(naive);

    const total = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(r.currentCost - total).toBeCloseTo(r.finalCost, 6);
  });

  it("applies batch savings only to the batchable share of traffic", () => {
    const line = { ...base, modelId: "claude-fable-5.2", cachedPrefixShare: 0.8 };
    expect(analyzeLine({ ...line, batchableShare: 0 }).levers.batch).toBe(0);
    expect(analyzeLine({ ...line, batchableShare: 0.5 }).levers.batch).toBeGreaterThan(0);
  });

  it("routes a share of easy requests to a smaller model when no cheaper frontier model exists", () => {
    const r = analyzeLine({ ...base, modelId: "gemini-helium", quality: "frontier" });
    expect(r.plan.kind).toBe("routing");
    const total = r.plan.segments.reduce((a, s) => a + s.share, 0);
    expect(total).toBeCloseTo(1, 6);
    const small = r.plan.segments.find((s) => s.modelId !== "gemini-helium");
    expect(small?.share).toBeCloseTo(ASSUMPTIONS.easyShare.chat, 6);
  });

  it("workload totals add up across lines", () => {
    const w = analyzeWorkload([
      base,
      { ...base, modelId: "claude-fable-5.2", task: "classification", batchableShare: 0.5, cachedPrefixShare: 0.5 },
    ]);
    const leverTotal = Object.values(w.levers).reduce((a, b) => a + b, 0);
    expect(w.currentMonthly - leverTotal).toBeCloseTo(w.optimisedMonthly, 6);
    expect(w.annualSavings).toBeCloseTo(w.monthlySavings * 12, 6);
  });
    it("keeps 'good enough' chat on tier 1 but allows tier 2 for classification", () => {
    const chat = analyzeLine({ ...base, modelId: "claude-fable-5.2" });
    for (const s of chat.plan.segments) expect(getModel(s.modelId).tiers.general).toBe(1);
    const cls = analyzeLine({ ...base, modelId: "claude-fable-5.2", task: "classification" });
    expect(cls.plan.kind).toBe("downgrade");
  }); 
});