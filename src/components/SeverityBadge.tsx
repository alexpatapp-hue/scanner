import type { LegalSeverity } from "@/lib/types";
import { SEVERITY_LABEL } from "@/lib/severity";

const CLASSES: Record<LegalSeverity, string> = {
  critical: "bg-severity-critical text-white",
  serious: "bg-severity-serious text-white",
  moderate: "bg-severity-moderate text-white",
  minor: "bg-severity-minor text-white",
};

export function SeverityBadge({ severity }: { severity: LegalSeverity }) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${CLASSES[severity]}`}
    >
      {SEVERITY_LABEL[severity]}
      <span className="sr-only"> legal exposure</span>
    </span>
  );
}
