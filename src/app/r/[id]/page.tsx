import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Results } from "@/components/Results";
import { analyzeWorkload } from "@/lib/engine";
import { getPublicReport } from "@/lib/reportStore";
import Link from "next/link";

async function ReportView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) notFound();
  // Recomputed from the stored inputs, so the page always matches the current engine.
  const result = analyzeWorkload(report.lines);
  return (
    <>
      <p className="text-sm">A shared LLM cost report. Email and company details are never shown here.</p>
      <Results result={result} lines={report.lines} interactive={false} />
    </>
  );
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">LLM Cost Report</h1>
      <Suspense fallback={<p>Loading report...</p>}>
        <ReportView params={params} />
      </Suspense>
            <Link href="/" className="underline">
        Run your own report
      </Link>
    </main>
  );
}