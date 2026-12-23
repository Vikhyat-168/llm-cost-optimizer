import { MODELS, getModel, type Model, type Tier } from "./models";

export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  /** Share of input tokens that is a repeated prefix (0 to 1). */
  cachedPrefixShare: number;
  /** Share of requests that can wait up to 24 hours (0 to 1). */
  batchableShare: number;
}

export interface Segment {
  modelId: string;
  share: number;
}

export type PlanKind = "keep" | "downgrade" | "routing";

export interface LineResult {
  currentCost: number;
  finalCost: number;
  plan: { kind: PlanKind; segments: Segment[] };
  levers: { downgrade: number; routing: number; caching: number; batch: number; committed: number };
  warnings: string[];
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  levers: LineResult["levers"];
}

// Assumptions (documented in ARCHITECTURE.md): none of these come from a provider.
export const ASSUMPTIONS = {
  committedDiscount: 0.2, // Meterline: flat 20% off list price (given in the brief)
  cacheHitRate: 0.9, // share of prefix tokens read from cache; the rest are cache misses
  // Share of requests assumed "easy" enough for a smaller model, by task type.
  easyShare: {
    chat: 0.6,
    classification: 0.8,
    summarisation: 0.6,
    rag: 0.5,
    code: 0.4,
    agentic: 0.3,
  } as Record<TaskType, number>,
};

const M = 1_000_000;

function allowedTiers(quality: Quality, task: TaskType): Tier[] {
  if (quality === "frontier") return [1];
  if (quality === "cheapest") return [1, 2, 3, null];
  // good_enough: small Tier 2 models only where they are reliable (simple, bounded tasks)
  return task === "classification" || task === "summarisation" ? [1, 2] : [1];
}

function tierKey(task: TaskType): keyof Model["tiers"] {
  if (task === "code") return "code";
  if (task === "agentic") return "agentic";
  return "general";
}

/** Cost of one request at list price, no caching, no batch. */
function standardUnit(m: Model, l: WorkloadLine): number {
  return (l.inputTokens * m.input + l.outputTokens * m.output) / M;
}

/** One request at list price with the prefix cached. Never worse than standard. */
function cachedUnit(m: Model, l: WorkloadLine): number {
  const prefix = l.inputTokens * l.cachedPrefixShare;
  const fresh = l.inputTokens - prefix;
  const h = ASSUMPTIONS.cacheHitRate;
  const missPrice = m.cacheWrite ?? m.input;
  const input = fresh * m.input + prefix * (h * m.cachedInput + (1 - h) * missPrice);
  const cost = (input + l.outputTokens * m.output) / M;
  return Math.min(cost, standardUnit(m, l));
}

/**
 * One batch request. Where batch stacks with caching, cache rates are assumed
 * to be half of standard too (true for OpenAI and Mistral per their pricing pages).
 * Where it does not (Groq), batch tokens are billed at the batch rate only.
 */
function batchUnit(m: Model, l: WorkloadLine): number {
  if (m.batchInput === null || m.batchOutput === null) return Infinity;
  if (!m.batchStacksWithCache) {
    return (l.inputTokens * m.batchInput + l.outputTokens * m.batchOutput) / M;
  }
  const prefix = l.inputTokens * l.cachedPrefixShare;
  const fresh = l.inputTokens - prefix;
  const h = ASSUMPTIONS.cacheHitRate;
  const missPrice = m.cacheWrite !== null ? m.cacheWrite / 2 : m.batchInput;
  const input = fresh * m.batchInput + prefix * (h * (m.cachedInput / 2) + (1 - h) * missPrice);
  return (input + l.outputTokens * m.batchOutput) / M;
}

export function analyzeLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const key = tierKey(line.task);
  const warnings: string[] = [];
  const baseUnit = standardUnit(current, line);

  let kind: PlanKind = "keep";
  let segments: Segment[] = [{ modelId: current.id, share: 1 }];

  // 1. Model change: downgrade first, routing only if no cheaper qualifying model exists.
  const cheaper = MODELS.filter(
    (m) =>
      m.id !== current.id &&
      allowedTiers(line.quality, line.task).includes(m.tiers[key]) &&
      standardUnit(m, line) < baseUnit,
  ).sort((a, b) => standardUnit(a, line) - standardUnit(b, line))[0];

  if (cheaper) {
    kind = "downgrade";
    segments = [{ modelId: cheaper.id, share: 1 }];
    if (cheaper.tiers[key] === null) {
      warnings.push(`${cheaper.name} has no public benchmark score, so its quality is unverified.`);
    }
  } else if (line.quality === "frontier") {
    const small = MODELS.filter(
      (m) => m.tiers[key] === 2 && standardUnit(m, line) < baseUnit,
    ).sort((a, b) => standardUnit(a, line) - standardUnit(b, line))[0];
    if (small) {
      const easy = ASSUMPTIONS.easyShare[line.task];
      kind = "routing";
      segments = [
        { modelId: current.id, share: 1 - easy },
        { modelId: small.id, share: easy },
      ];
    }
  }

  const req = line.requestsPerMonth;
  const sum = (f: (m: Model) => number) =>
    segments.reduce((acc, s) => acc + s.share * req * f(getModel(s.modelId)), 0);

  const currentCost = req * baseUnit;
  const afterModel = sum((m) => standardUnit(m, line));
  // 2. Caching, priced on the model(s) we end up on.
  const afterCaching = sum((m) => cachedUnit(m, line));
  // 3. Batch, on top of caching, only where it is actually cheaper.
  const b = line.batchableShare;
  const afterBatch = sum((m) => {
    const c = cachedUnit(m, line);
    return (1 - b) * c + b * Math.min(c, batchUnit(m, line));
  });
  // 4. Meterline committed-use discount, last.
  const finalCost = afterBatch * (1 - ASSUMPTIONS.committedDiscount);

  const modelSaving = currentCost - afterModel;
  return {
    currentCost,
    finalCost,
    plan: { kind, segments },
    levers: {
      downgrade: kind === "downgrade" ? modelSaving : 0,
      routing: kind === "routing" ? modelSaving : 0,
      caching: afterModel - afterCaching,
      batch: afterCaching - afterBatch,
      committed: afterBatch - finalCost,
    },
    warnings,
  };
}

export function analyzeWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(analyzeLine);
  const levers = { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 };
  let currentMonthly = 0;
  let optimisedMonthly = 0;
  for (const r of results) {
    currentMonthly += r.currentCost;
    optimisedMonthly += r.finalCost;
    levers.downgrade += r.levers.downgrade;
    levers.routing += r.levers.routing;
    levers.caching += r.levers.caching;
    levers.batch += r.levers.batch;
    levers.committed += r.levers.committed;
  }
  const monthlySavings = currentMonthly - optimisedMonthly;
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    levers,
  };
}

export interface Option {
  modelId: string;
  monthlyCost: number;
  tier: Tier;
  tradeOff: string;
}

/** The three cheapest models that satisfy the line's quality rule (list price, before other levers). */
export function topOptions(line: WorkloadLine): Option[] {
  const key = tierKey(line.task);
  const allowed = allowedTiers(line.quality, line.task);
  return MODELS.filter((m) => allowed.includes(m.tiers[key]))
    .map((m) => ({ m, cost: line.requestsPerMonth * standardUnit(m, line) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 3)
    .map(({ m, cost }) => ({
      modelId: m.id,
      monthlyCost: cost,
      tier: m.tiers[key],
      tradeOff:
        m.tiers[key] === null
          ? "No public benchmark score, so quality is unverified."
          : m.tiers[key] === 1
            ? "Frontier-tier quality on this task."
            : m.tiers[key] === 2
              ? "Cheaper, but lower benchmark scores than frontier models."
              : "Cheapest, with the lowest benchmark scores.",
    }));
}