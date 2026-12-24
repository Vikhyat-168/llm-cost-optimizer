import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { leadSchema } from "@/lib/lead";
import { createRateLimiter } from "@/lib/limits";

const allowIp = createRateLimiter(5, 10 * 60_000); // 5 signups per IP per 10 minutes

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!allowIp(ip)) return fail("Too many sign-ups from your network. Please try again later.", 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("That request was not valid.", 400);
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return fail("Please check your email address.", 400);
  const d = parsed.data;

  // Bots fill the hidden field. Pretend it worked and store nothing.
  if (d.website) return NextResponse.json({ ok: true });

  try {
    const { error } = await getDb()
      .from("leads")
      .insert({
        report_id: d.reportId,
        email: d.email,
        company: d.company || null,
        role: d.role || null,
        spend_band: d.spendBand ?? null,
        wants_call: d.wantsCall ?? false,
      });
    if (error) throw error;
  } catch (error) {
    console.error("save lead failed:", error instanceof Error ? error.message : error);
    return fail("We could not save your details right now. Please try again in a moment.", 503);
  }

  return NextResponse.json({ ok: true });
}