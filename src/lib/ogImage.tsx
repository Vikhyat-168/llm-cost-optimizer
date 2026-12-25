import { ImageResponse } from "next/og";
import { analyzeWorkload } from "./engine";
import { getPublicReport } from "./reportStore";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export async function renderReportImage(id: string) {
  const report = await getPublicReport(id);
  const result = report ? analyzeWorkload(report.lines) : null;
  const headline = result && result.annualSavings >= 600 ? usd.format(result.annualSavings) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#0b1220",
          color: "white",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: "#93c5fd" }}>LLM Cost Optimizer</div>
        <div style={{ display: "flex", fontSize: 44, marginTop: 24 }}>
          {headline ? "This team could save" : "LLM cost report"}
        </div>
        <div style={{ display: "flex", fontSize: 140, fontWeight: 700, color: "#22c55e", marginTop: 8 }}>
          {headline ?? (result ? "Already efficient" : "Not found")}
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 8 }}>
          {headline ? "per year on LLM API costs" : "Run your own report to see your savings"}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}