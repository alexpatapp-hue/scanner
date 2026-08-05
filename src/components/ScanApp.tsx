"use client";

import { useState, useRef } from "react";
import type { ScanReport } from "@/lib/types";
import { Disclaimer } from "./Disclaimer";
import { ResultsSummary } from "./ResultsSummary";
import { ViolationCard } from "./ViolationCard";
import { StatementPanel } from "./StatementPanel";

type Status = "idle" | "scanning" | "done" | "error";

export function ScanApp() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ScanReport | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("scanning");
    setError(null);
    setReport(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "The scan failed. Please try again.");
        setStatus("error");
        return;
      }

      setReport(data.report);
      setStatus("done");
      // Move focus to results for keyboard/screen-reader users.
      requestAnimationFrame(() => resultsRef.current?.focus());
    } catch {
      setError("Could not reach the scanner. Check your connection and retry.");
      setStatus("error");
    }
  }

  async function downloadPdf() {
    if (!report) return;
    setPdfLoading(true);
    try {
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report }),
      });
      if (!res.ok) throw new Error("pdf failed");
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = "accessibility-pre-audit.pdf";
      a.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setError("The PDF could not be generated. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="url" className="block text-base font-semibold">
          Website address to scan
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="url"
            name="url"
            type="url"
            required
            inputMode="url"
            autoComplete="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            aria-describedby="url-hint"
            className="w-full rounded-md border border-zinc-300 px-4 py-3 text-base shadow-sm focus:border-brand"
          />
          <button
            type="submit"
            disabled={status === "scanning"}
            className="rounded-md bg-brand px-6 py-3 text-base font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {status === "scanning" ? "Scanning…" : "Scan site"}
          </button>
        </div>
        <p id="url-hint" className="text-sm text-zinc-600">
          Enter a single public web address (including https://). One page is
          scanned per run.
        </p>
      </form>

      {/* Live region so status changes are announced to screen readers. */}
      <div aria-live="polite" className="sr-only">
        {status === "scanning" && "Scanning the site, please wait."}
        {status === "done" && "Scan complete. Results are shown below."}
        {status === "error" && error}
      </div>

      {status === "scanning" && (
        <p className="rounded-md border border-zinc-200 bg-white p-4 text-zinc-700">
          Loading the page in a headless browser and running the WCAG 2.1 AA
          checks. This usually takes 10–20 seconds.
        </p>
      )}

      {status === "error" && error && (
        <p
          role="alert"
          className="rounded-md border-l-4 border-red-600 bg-red-50 p-4 text-red-800"
        >
          {error}
        </p>
      )}

      {status === "done" && report && (
        <div
          ref={resultsRef}
          tabIndex={-1}
          className="space-y-8 outline-none"
          aria-label="Scan results"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Results</h2>
              <p className="text-sm text-zinc-600">
                {report.url} · scanned{" "}
                {new Date(report.scannedAt).toLocaleString("en-IE")} ·{" "}
                {report.standard}
              </p>
            </div>
            <button
              type="button"
              onClick={downloadPdf}
              disabled={pdfLoading}
              className="rounded-md border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-blue-50 disabled:opacity-60"
            >
              {pdfLoading ? "Preparing PDF…" : "Download PDF report"}
            </button>
          </div>

          <Disclaimer />
          <ResultsSummary report={report} />

          <section aria-labelledby="findings-heading" className="space-y-4">
            <h2 id="findings-heading" className="text-xl font-bold">
              Findings ({report.violations.length}) — ranked by legal exposure
            </h2>
            {report.violations.length === 0 ? (
              <p className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
                No automatically detectable WCAG 2.1 AA violations were found.
                This is a good sign, but it does not confirm conformance — a
                manual audit is still required.
              </p>
            ) : (
              report.violations.map((v) => (
                <ViolationCard key={v.id} violation={v} />
              ))
            )}
            {report.incompleteCount > 0 && (
              <p className="rounded-md border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
                axe flagged {report.incompleteCount} item
                {report.incompleteCount === 1 ? "" : "s"} it could not decide
                automatically. These require manual review and are not counted
                as passes or failures above.
              </p>
            )}
          </section>

          <StatementPanel report={report} />
        </div>
      )}
    </div>
  );
}
