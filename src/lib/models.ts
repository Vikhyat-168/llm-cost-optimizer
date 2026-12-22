export type Provider = "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq";
export type Tier = 1 | 2 | 3 | null; // null = unrated, no public benchmark

export interface Model {
  id: string;
  provider: Provider;
  name: string;
  flavour: "flagship" | "mid" | "small";
  // USD per 1M tokens. Standard rates.
  input: number;
  output: number;
  cachedInput: number;
  /** Cache write price per 1M tokens where the provider charges extra; null if free. */
  cacheWrite: number | null;
  /** Batch (or off-peak for DeepSeek) rates; null if no batch option. */
  batchInput: number | null;
  batchOutput: number | null;
  /** Groq: batch discount replaces the caching discount. */
  batchStacksWithCache: boolean;
  /** general = Intelligence Index, code = FrontierCode-AA, agentic = Terminal-Bench 4.1 */
  tiers: { general: Tier; code: Tier; agentic: Tier };
}

// Sources and dates: PRICING_SOURCES.md. Tiers and judgment notes: MODEL_TIERS.md.
// DeepSeek: standard = peak rate; "batch" = off-peak rate (no batch API exists).
// Cache write uses the shortest TTL listed (OpenAI 30m, Anthropic 5m).
// Haiku 5.5 uses the up-to-100k-token prompt rate.
export const MODELS: Model[] = [
  { id: "gpt-6.3-astra", provider: "OpenAI", name: "GPT-6.3 Astra", flavour: "flagship", input: 8, output: 40, cachedInput: 0.4, cacheWrite: 10, batchInput: 4, batchOutput: 20, batchStacksWithCache: true, tiers: { general: 1, code: 1, agentic: 1 } },
  { id: "gpt-6.2-sol", provider: "OpenAI", name: "GPT-6.2 Sol", flavour: "mid", input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchInput: 1, batchOutput: 5, batchStacksWithCache: true, tiers: { general: 1, code: 1, agentic: 1 } },
  { id: "gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", flavour: "small", input: 0.1, output: 0.5, cachedInput: 0.01, cacheWrite: 0.125, batchInput: 0.05, batchOutput: 0.25, batchStacksWithCache: true, tiers: { general: 3, code: 2, agentic: 3 } },

  { id: "claude-fable-5.2", provider: "Anthropic", name: "Claude Fable 5.2", flavour: "flagship", input: 8, output: 40, cachedInput: 0.2, cacheWrite: 10, batchInput: 4, batchOutput: 20, batchStacksWithCache: true, tiers: { general: 1, code: 1, agentic: 1 } },
  { id: "claude-sonnet-5.6", provider: "Anthropic", name: "Claude Sonnet 5.6", flavour: "mid", input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchInput: 1, batchOutput: 5, batchStacksWithCache: true, tiers: { general: 1, code: 1, agentic: 1 } },
  { id: "claude-haiku-5.5", provider: "Anthropic", name: "Claude Haiku 5.5", flavour: "small", input: 0.1, output: 0.5, cachedInput: 0.01, cacheWrite: 0.125, batchInput: 0.05, batchOutput: 0.25, batchStacksWithCache: true, tiers: { general: 2, code: 2, agentic: 2 } },

  { id: "gemini-4-carbon", provider: "Google", name: "Gemini Carbon", flavour: "flagship", input: 4, output: 20, cachedInput: 0.2, cacheWrite: null, batchInput: 2, batchOutput: 10, batchStacksWithCache: true, tiers: { general: 1, code: 1, agentic: 1 } },
  { id: "gemini-helium", provider: "Google", name: "Gemini Helium", flavour: "mid", input: 1.5, output: 7.5, cachedInput: 0.075, cacheWrite: null, batchInput: 0.75, batchOutput: 3.75, batchStacksWithCache: true, tiers: { general: 1, code: 1, agentic: 1 } },
  { id: "gemini-3.5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite", flavour: "small", input: 0.3, output: 2.5, cachedInput: 0.03, cacheWrite: null, batchInput: 0.15, batchOutput: 1.25, batchStacksWithCache: true, tiers: { general: null, code: null, agentic: null } },

  { id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", flavour: "flagship", input: 0.7, output: 2.1, cachedInput: 0.07, cacheWrite: null, batchInput: 0.35, batchOutput: 1.05, batchStacksWithCache: true, tiers: { general: 3, code: 3, agentic: 3 } },
  { id: "mistral-5-flash", provider: "Mistral", name: "Mistral 5 Flash", flavour: "mid", input: 0.21, output: 0.6, cachedInput: 0.025, cacheWrite: null, batchInput: 0.105, batchOutput: 0.3, batchStacksWithCache: true, tiers: { general: 2, code: 2, agentic: 2 } },
  { id: "mistral-5-nano", provider: "Mistral", name: "Mistral 5 Nano", flavour: "small", input: 0.105, output: 0.3, cachedInput: 0.0125, cacheWrite: null, batchInput: 0.0525, batchOutput: 0.15, batchStacksWithCache: true, tiers: { general: 2, code: null, agentic: null } },

  { id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro", flavour: "flagship", input: 1.32, output: 3.96, cachedInput: 0.044, cacheWrite: null, batchInput: 0.66, batchOutput: 1.98, batchStacksWithCache: true, tiers: { general: null, code: null, agentic: null } },
  { id: "deepseek-v4.1-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", flavour: "small", input: 0.3, output: 1.2, cachedInput: 0.006, cacheWrite: null, batchInput: 0.15, batchOutput: 0.6, batchStacksWithCache: true, tiers: { general: 2, code: 2, agentic: 2 } },

  { id: "gpt-oss-120b", provider: "Groq", name: "GPT OSS 120B (Groq)", flavour: "mid", input: 0.33, output: 0.71, cachedInput: 0.165, cacheWrite: null, batchInput: 0.165, batchOutput: 0.355, batchStacksWithCache: false, tiers: { general: null, code: null, agentic: null } },
  { id: "gpt-oss-20b", provider: "Groq", name: "GPT OSS 20B (Groq)", flavour: "small", input: 0.17, output: 0.36, cachedInput: 0.085, cacheWrite: null, batchInput: 0.085, batchOutput: 0.18, batchStacksWithCache: false, tiers: { general: null, code: null, agentic: null } },
];

export function getModel(id: string): Model {
  const m = MODELS.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}