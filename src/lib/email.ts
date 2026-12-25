export function buildReportEmail(link: string) {
  return {
    subject: "Your LLM cost report",
    html: `<p>Thanks for using LLM Cost Optimizer.</p><p><a href="${link}">View your report</a></p><p>If the link does not open, copy this address: ${link}</p>`,
  };
}

/** Best-effort: returns false instead of throwing, so a failed email never loses a lead. */
export async function sendReportEmail(to: string, link: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const { subject, html } = buildReportEmail(link);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: "LLM Cost Optimizer <onboarding@resend.dev>", to: [to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("send email failed:", res.status);
    return res.ok;
  } catch {
    console.error("send email failed: network or timeout");
    return false;
  }
}