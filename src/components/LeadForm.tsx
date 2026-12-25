"use client";
import { useId, useState } from "react";
import { SPEND_BANDS } from "@/lib/lead";

const inputClass = "w-full rounded border border-gray-400 bg-white px-2 py-1.5 text-black";

export function LeadForm({ getReportId, highSavings }: { getReportId: () => Promise<string | null>; highSavings: boolean }) {
  const ids = { email: useId(), company: useId(), role: useId(), spend: useId() };
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [wantsCall, setWantsCall] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [emailed, setEmailed] = useState(false);

  async function submit() {
    setBusy(true);
    setMessage(null);
    try {
      const reportId = await getReportId();
      if (!reportId) {
        setMessage("We could not save your report, so we could not save your details either. Please try again.");
        return;
      }
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reportId,
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: spendBand || undefined,
          wantsCall,
          website,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setMessage(data.message ?? "Something went wrong. Please try again.");
        return;
      }
      setEmailed(Boolean(data.emailed));
      setDone(true);
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p role="status" className="rounded-lg border border-gray-400 p-4">
          {emailed
          ? "Thanks, we have emailed you a link to your report."
          : "Thanks, your report is saved with your email. Email delivery is limited in this demo, so keep the link above."}
      </p>
    );
  }

  return (
    <section className="space-y-3 rounded-lg border border-gray-400 p-4">
      <h2 className="text-xl font-semibold">Save this report</h2>
      <p className="text-sm">Add your email to keep a link to this report. We only ask after you have seen your results.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={ids.email} className="mb-1 block text-sm font-medium">Email (required)</label>
          <input id={ids.email} type="email" autoComplete="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor={ids.company} className="mb-1 block text-sm font-medium">Company (optional)</label>
          <input id={ids.company} className={inputClass} maxLength={100} value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
        <div>
          <label htmlFor={ids.role} className="mb-1 block text-sm font-medium">Your role (optional)</label>
          <input id={ids.role} className={inputClass} maxLength={100} value={role} onChange={(e) => setRole(e.target.value)} />
        </div>
        <div>
          <label htmlFor={ids.spend} className="mb-1 block text-sm font-medium">Monthly LLM spend (optional)</label>
          <select id={ids.spend} className={inputClass} value={spendBand} onChange={(e) => setSpendBand(e.target.value)}>
            <option value="">Prefer not to say</option>
            {Object.entries(SPEND_BANDS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>
      {/* Honeypot: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute left-[-9999px]">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      {highSavings ? (
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={wantsCall} onChange={(e) => setWantsCall(e.target.checked)} />
          I would like a call with Meterline about capturing these savings
        </label>
      ) : null}
      <button type="button" className="rounded bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={busy || email.trim().length === 0} onClick={submit}>
        {busy ? "Saving..." : "Save my report"}
      </button>
      {message ? <p role="alert" className="text-red-600">{message}</p> : null}
    </section>
  );
}