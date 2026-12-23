"use client";
import { useId, useState } from "react";
import { analyzeWorkload, type WorkloadResult } from "@/lib/engine";
import { MODELS } from "@/lib/models";
import { EMPTY_LINE, workloadSchema, type LineInput } from "@/lib/schema";
import { useStoredState } from "@/lib/useStoredState";

const DEFAULT_LINES: LineInput[] = [EMPTY_LINE];
const STORAGE_KEY = "workload-lines-v1";

// Lenient on purpose: half-typed values must survive a reload. Strict validation happens on Calculate.
function parseStored(raw: unknown): LineInput[] | null {
  return Array.isArray(raw) && raw.length > 0 ? (raw as LineInput[]) : null;
}

const TASKS: Record<LineInput["task"], string> = {
  chat: "Chat assistant",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const QUALITY: Record<LineInput["quality"], string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const inputClass = "w-full rounded border border-gray-400 bg-white px-2 py-1.5 text-black";

function NumberField(props: { label: string; value: number; onChange: (v: number) => void; suffix?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {props.label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="number"
          className={inputClass}
          value={props.value}
          onChange={(e) => props.onChange(Number(e.target.value))}
        />
        {props.suffix ? <span className="text-sm">{props.suffix}</span> : null}
      </div>
    </div>
  );
}

function SelectField<T extends string>(props: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {props.label}
      </label>
      <select id={id} className={inputClass} value={props.value} onChange={(e) => props.onChange(e.target.value as T)}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function WorkloadForm() {
  const [lines, setLines] = useStoredState<LineInput[]>(STORAGE_KEY, DEFAULT_LINES, parseStored);
  const [result, setResult] = useState<WorkloadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function updateLine(index: number, patch: Partial<LineInput>) {
    setLines(lines.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function calculate() {
    const parsed = workloadSchema.safeParse({ lines });
    if (!parsed.success) {
      setResult(null);
      setError("Check your numbers: volumes must be at least 1, and shares must be between 0% and 100%.");
      return;
    }
    setError(null);
    setResult(analyzeWorkload(parsed.data.lines));
  }

  const modelOptions = MODELS.map((m) => ({ value: m.id, label: `${m.provider}: ${m.name}` }));

  return (
    <div className="space-y-6">
      {lines.map((line, i) => (
        <fieldset key={i} className="space-y-4 rounded-lg border border-gray-400 p-4">
          <legend className="px-2 text-sm font-semibold">Workload line {i + 1}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label="Current model" value={line.modelId} options={modelOptions} onChange={(v) => updateLine(i, { modelId: v })} />
            <SelectField
              label="Task type"
              value={line.task}
              options={Object.entries(TASKS).map(([value, label]) => ({ value: value as LineInput["task"], label }))}
              onChange={(v) => updateLine(i, { task: v })}
            />
            <NumberField label="Requests per month" value={line.requestsPerMonth} onChange={(v) => updateLine(i, { requestsPerMonth: v })} />
            <SelectField
              label="Quality requirement"
              value={line.quality}
              options={Object.entries(QUALITY).map(([value, label]) => ({ value: value as LineInput["quality"], label }))}
              onChange={(v) => updateLine(i, { quality: v })}
            />
            <NumberField label="Average input tokens per request" value={line.inputTokens} onChange={(v) => updateLine(i, { inputTokens: v })} />
            <NumberField label="Average output tokens per request" value={line.outputTokens} onChange={(v) => updateLine(i, { outputTokens: v })} />
            <NumberField
              label="Input that is a repeated prefix (system prompt, shared context)"
              value={Math.round(line.cachedPrefixShare * 100)}
              suffix="%"
              onChange={(v) => updateLine(i, { cachedPrefixShare: v / 100 })}
            />
            <NumberField
              label="Requests that can wait up to 24 hours"
              value={Math.round(line.batchableShare * 100)}
              suffix="%"
              onChange={(v) => updateLine(i, { batchableShare: v / 100 })}
            />
          </div>
          {lines.length > 1 ? (
            <button type="button" className="text-sm underline" onClick={() => setLines(lines.filter((_, j) => j !== i))}>
              Remove this line
            </button>
          ) : null}
        </fieldset>
      ))}

      <div className="flex flex-wrap gap-3">
        {lines.length < 10 ? (
          <button type="button" className="rounded border border-gray-400 px-4 py-2" onClick={() => setLines([...lines, EMPTY_LINE])}>
            Add another line
          </button>
        ) : null}
        <button type="button" className="rounded bg-blue-700 px-4 py-2 font-semibold text-white" onClick={calculate}>
          Calculate savings
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      ) : null}

      {result ? (
        <section aria-live="polite" className="rounded-lg border border-gray-400 p-4">
          <p>Current monthly spend: <strong>{usd.format(result.currentMonthly)}</strong></p>
          <p>Optimised monthly spend: <strong>{usd.format(result.optimisedMonthly)}</strong></p>
          <p>Annual savings: <strong>{usd.format(result.annualSavings)}</strong></p>
        </section>
      ) : null}
    </div>
  );
}