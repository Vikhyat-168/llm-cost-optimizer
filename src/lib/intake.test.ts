import { describe, expect, it } from "vitest";
import { buildSystemPrompt, parseIntakeResponse } from "./intake";
import { MODELS } from "./models";

const goodLine = {
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 40000,
  inputTokens: 2000,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.8,
  batchableShare: 0,
  inferred: ["modelId", "inputTokens", "outputTokens"],
};

describe("intake output validation", () => {
  it("accepts valid JSON and keeps the inferred field list", () => {
    const r = parseIntakeResponse(JSON.stringify({ lines: [goodLine] }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].line.requestsPerMonth).toBe(40000);
      expect(r.lines[0].inferred).toContain("modelId");
    }
  });

  it("accepts JSON wrapped in a markdown code fence", () => {
    const r = parseIntakeResponse("```json\n" + JSON.stringify({ lines: [goodLine] }) + "\n```");
    expect(r.ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    expect(parseIntakeResponse("Sure! Here is your workload.").ok).toBe(false);
  });

  it("rejects a model id the model made up", () => {
    const r = parseIntakeResponse(JSON.stringify({ lines: [{ ...goodLine, modelId: "gpt-4-turbo" }] }));
    expect(r.ok).toBe(false);
  });

  it("rejects an empty line list so the user falls back to the manual form", () => {
    expect(parseIntakeResponse(JSON.stringify({ lines: [] })).ok).toBe(false);
  });

  it("lists every model id in the prompt", () => {
    const prompt = buildSystemPrompt();
    for (const m of MODELS) expect(prompt).toContain(m.id);
  });
});