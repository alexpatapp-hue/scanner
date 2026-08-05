import type { ScanReport, LegalSeverity } from "@/lib/types";
import { SEVERITY_LABEL } from "@/lib/severity";
import { SCORE_CAVEAT } from "@/lib/disclaimer";

const SEVERITY_TEXT: Record<LegalSeverity, string> = {
  critical: "text-severity-critical",
  serious: "text-severity-serious",
  moderate: "text-severity-moderate",
  minor: "text-severity-minor",
};

export function ResultsSummary({ report }: { report: ScanReport }) {
  const order: LegalSeverity[] = ["critical", "serious", "moderate", "minor"];

  return (
    <section aria-labelledby="summary-heading" className="space-y-4">
      <h2 id="summary-heading" className="text-xl font-bold">
        Summary
      </h2>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Rules failed" value={report.violations.length} />
        <Stat label="Total issues" value={report.totalIssues} />
        <Stat label="Need manual review" value={report.incompleteCount} />
        <Stat
          label="Indicative score"
          value={report.indicativeScore}
          caption={SCORE_CAVEAT}
        />
      </dl>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {order.map((s) => (
          <div
            key={s}
            className="rounded-lg border border-zinc-200 bg-white p-4 text-center"
          >
            <dt className="text-sm text-zinc-600">{SEVERITY_LABEL[s]}</dt>
            <dd className={`text-2xl font-bold ${SEVERITY_TEXT[s]}`}>
              {report.severityBreakdown[s]}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Stat({
  label,
  value,
  caption,
}: {
  label: string;
  value: number;
  caption?: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4">
      <dt className="text-sm text-zinc-600">{label}</dt>
      <dd className="text-3xl font-bold text-zinc-900">{value}</dd>
      {caption && <p className="mt-1 text-xs text-zinc-500">{caption}</p>}
    </div>
  );
}
