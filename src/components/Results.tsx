import { topOptions, type WorkloadResult } from "@/lib/engine";
import { getModel } from "@/lib/models";
import type { LineInput } from "@/lib/schema";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const LEVER_LABELS = {
  downgrade: "Model downgrade",
  routing: "Routing easy requests to a small model",
  caching: "Prompt caching",
  batch: "Batch pricing",
  committed: "Meterline committed capacity (flat 20%)",
} as const;

function reasonFor(result: WorkloadResult["lines"][number], line: LineInput): string {
  const current = getModel(line.modelId).name;
  const { kind, segments } = result.plan;
    if (kind === "downgrade") {
    const to = getModel(segments[0].modelId);
    const small = to.tiers.general === 2 ? " It is a smaller model, so test it on a sample of your own data before switching." : "";
    return `${to.name} meets your quality requirement for this task at a lower price.${small}`;
  }
  if (kind === "routing") {
    const small = segments.find((s) => s.modelId !== line.modelId);
    const pct = small ? Math.round(small.share * 100) : 0;
    return `Send about ${pct}% of easy requests to ${small ? getModel(small.modelId).name : "a small model"} and keep the rest on ${current}. The split is an assumption.`;
  }
  return `${current} is already the cheapest model that meets your quality requirement. Only caching, batch and the committed discount apply.`;
}

export function Results({ result, lines, interactive = true }: { result: WorkloadResult; lines: LineInput[]; interactive?: boolean }) {
  const levers = Object.entries(result.levers) as [keyof typeof LEVER_LABELS, number][];
  const maxLever = Math.max(...levers.map(([, v]) => v), 1);

  return (
    <section aria-live="polite" className="space-y-6 rounded-lg border border-gray-400 p-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <p className="text-sm">Current monthly spend</p>
          <p className="text-3xl font-bold">{usd.format(result.currentMonthly)}</p>
        </div>
        <div>
          <p className="text-sm">Optimised monthly spend</p>
          <p className="text-3xl font-bold">{usd.format(result.optimisedMonthly)}</p>
        </div>
        <div>
          <p className="text-sm">Annual savings</p>
          <p className={`text-3xl font-bold ${result.monthlySavings >= 50 ? "text-green-500" : ""}`}>{usd.format(result.annualSavings)}</p>
        </div>
      </div>

      {result.monthlySavings < 50 ? (
        <p>
          Your setup is already efficient. We can&apos;t find meaningful savings, and we won&apos;t invent any. Prices change often.
          {interactive
            ? " Sign up below and we'll tell you when prices drop for your stack."
            : " Run your own report to get price-drop alerts for your stack."}
        </p>
      ) : null}

      {result.monthlySavings > 1000 ? (
        <p className="rounded border border-blue-500 p-3">
          Savings this size are worth a conversation. Meterline sells committed-use capacity at a discount and routes each
          request to the cheapest model that can handle it, so you can capture more of this.
          {interactive ? " Book a call below." : " Run your own report to book a call."}
        </p>
      ) : null}

      <div>
        <h2 className="mb-2 text-xl font-semibold">Where the savings come from</h2>
        <ul className="space-y-2">
          {levers.map(([key, value]) => (
            <li key={key}>
              <div className="flex justify-between text-sm">
                <span>{LEVER_LABELS[key]}</span>
                <span>{usd.format(value)} per month</span>
              </div>
              <div aria-hidden="true" className="h-3 rounded bg-gray-700">
                <div className="h-3 rounded bg-green-500" style={{ width: `${(value / maxLever) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm">Levers are applied in this order so nothing is counted twice: model change, caching, batch, committed discount.</p>
      </div>

      <div>
        <h2 className="mb-2 text-xl font-semibold">Line by line</h2>
        <ul className="space-y-4">
          {result.lines.map((r, i) => (
            <li key={i} className="rounded border border-gray-500 p-3">
              <p className="font-semibold">
                Line {i + 1}: {getModel(lines[i].modelId).name} costs {usd.format(r.currentCost)} per month
              </p>
              <p>
                Recommended:{" "}
                {r.plan.segments.map((s) => `${Math.round(s.share * 100)}% on ${getModel(s.modelId).name}`).join(", ")}, at{" "}
                {usd.format(r.finalCost)} per month after all levers (saves {usd.format(r.currentCost - r.finalCost)}).
              </p>
              <p className="text-sm">{reasonFor(r, lines[i])}</p>
              {r.warnings.map((w) => (
                <p key={w} className="text-sm text-yellow-400">
                  Warning: {w}
                </p>
              ))}
                            <details className="mt-2 text-sm">
                <summary className="cursor-pointer">Top 3 options for this line</summary>
                <ul className="mt-1 space-y-1">
                  {topOptions(lines[i]).map((o) => (
                    <li key={o.modelId}>
                      {getModel(o.modelId).name}: {usd.format(o.monthlyCost)} per month at list price, tier {o.tier ?? "unrated"}. {o.tradeOff}
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}