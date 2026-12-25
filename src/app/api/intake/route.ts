import { NextResponse } from "next/server";
import { buildGeminiRequest, MAX_INTAKE_CHARS, parseIntakeResponse } from "@/lib/intake";
import { createDailyCap, createRateLimiter } from "@/lib/limits";
import { allow, ipKey } from "@/lib/limitsDb";

const MODEL = "gemini-3.5-flash-lite";
// Below Google's free-tier daily limit, so users see our message rather than a raw error.
const DAILY_CAP = 300;
const allowIp = createRateLimiter(6, 10 * 60_000); // 6 calls per IP per 10 minutes
const takeDaily = createDailyCap(DAILY_CAP);

function fallback(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fallback("The AI helper is switched off right now. Please fill in the form below.", 503);
  }

  let text: unknown;
  try {
    ({ text } = await request.json());
  } catch {
    return fallback("That request was not valid.", 400);
  }
  if (typeof text !== "string" || text.trim().length === 0) {
    return fallback("Describe your workload in a sentence or two first.", 400);
  }
  if (text.length > MAX_INTAKE_CHARS) {
    return fallback(`Please keep it under ${MAX_INTAKE_CHARS} characters, or use the form below.`, 400);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await allow(ipKey("intake", ip), 600, 6, () => allowIp(ip)))) {
    return fallback("You have used the AI helper a lot in a short time. Please use the form below.", 429);
  }
  if (!(await allow("intake:daily", 86400, DAILY_CAP, takeDaily))) {
    return fallback("The AI helper has reached its daily limit. Please use the form below.", 503);
  }

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(buildGeminiRequest(text.trim())),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      return fallback("The AI helper is unavailable right now. Please fill in the form below.", 502);
    }
    const data = await res.json();
    const raw: unknown = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof raw !== "string") {
      return fallback("The AI helper gave an empty answer. Please fill in the form below.", 502);
    }
    const result = parseIntakeResponse(raw);
    if (!result.ok) {
      return fallback("The AI helper could not read that description. Please fill in the form below.", 422);
    }
    return NextResponse.json({ ok: true, lines: result.lines });
  } catch {
    return fallback("The AI helper timed out. Please fill in the form below.", 504);
  }
}