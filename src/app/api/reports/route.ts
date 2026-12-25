import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { analyzeWorkload } from "@/lib/engine";
import { createRateLimiter } from "@/lib/limits";
import { newReportId } from "@/lib/report";
import { workloadSchema } from "@/lib/schema";
import { allow, ipKey } from "@/lib/limitsDb";

const allowIp = createRateLimiter(10, 10 * 60_000); // 10 saved reports per IP per 10 minutes

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await allow(ipKey("reports", ip), 600, 10, () => allowIp(ip)))) return fail("You have saved a lot of reports in a short time. Please try again later.", 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("That request was not valid.", 400);
  }

  const parsed = workloadSchema.safeParse(body);
  if (!parsed.success) return fail("Check your numbers before creating a link.", 400);

  const result = analyzeWorkload(parsed.data.lines);
  const id = newReportId();

  try {
    const { error } = await getDb().from("reports").insert({
      id,
      lines: parsed.data.lines,
      current_monthly: result.currentMonthly,
      optimised_monthly: result.optimisedMonthly,
      annual_savings: result.annualSavings,
    });
    if (error) throw error;
    } catch (error) {
    console.error("save report failed:", error instanceof Error ? error.message : error);
    return fail("We could not save your report right now. Your results above are still correct.", 503);
  }

  return NextResponse.json({ ok: true, id });
}