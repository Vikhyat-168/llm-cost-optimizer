import { z } from "zod";
import { MODELS } from "./models";

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];

export const lineSchema = z.object({
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(500_000),
  task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  /** 0 to 1 */
  cachedPrefixShare: z.number().min(0).max(1),
  /** 0 to 1 */
  batchableShare: z.number().min(0).max(1),
});

export const workloadSchema = z.object({
  lines: z.array(lineSchema).min(1).max(10),
});

export type LineInput = z.infer<typeof lineSchema>;
export type WorkloadInput = z.infer<typeof workloadSchema>;

export const EMPTY_LINE: LineInput = {
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 10000,
  inputTokens: 1000,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
};