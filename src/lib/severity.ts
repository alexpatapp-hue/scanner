import type { LegalSeverity } from "./types";

/** Ordering used to rank violations, highest legal exposure first. */
export const SEVERITY_ORDER: Record<LegalSeverity, number> = {
  critical: 0,
  serious: 1,
  moderate: 2,
  minor: 3,
};

/** Weight applied per distinct failing rule when computing the indicative score. */
const SEVERITY_WEIGHT: Record<LegalSeverity, number> = {
  critical: 10,
  serious: 6,
  moderate: 3,
  minor: 1,
};

export const SEVERITY_LABEL: Record<LegalSeverity, string> = {
  critical: "Critical",
  serious: "Serious",
  moderate: "Moderate",
  minor: "Minor",
};

/**
 * Fallback severity for rules that are not in our hand-authored map. We derive
 * a conservative severity from the WCAG level the rule maps to: Level A
 * failures block more fundamental access than Level AA refinements, so they
 * rank higher by default. Anything we cannot classify is treated as
 * "moderate" rather than dismissed.
 */
export function deriveSeverityFromTags(
  wcagTags: string[],
  axeImpact: string | null,
): LegalSeverity {
  const isLevelA = wcagTags.includes("wcag2a") || wcagTags.includes("wcag21a");
  if (axeImpact === "critical") return isLevelA ? "critical" : "serious";
  if (axeImpact === "serious") return "serious";
  if (axeImpact === "moderate") return "moderate";
  if (axeImpact === "minor") return "minor";
  return isLevelA ? "serious" : "moderate";
}

/**
 * Indicative 0–100 score. This is a *rough* signal for the summary card, not a
 * compliance measure — the report is explicit that automated testing cannot
 * certify compliance. The score starts at 100 and subtracts weighted penalties
 * for each distinct failing rule, floored at 0.
 */
export function computeIndicativeScore(
  severities: LegalSeverity[],
): number {
  const penalty = severities.reduce(
    (sum, s) => sum + SEVERITY_WEIGHT[s],
    0,
  );
  return Math.max(0, Math.min(100, 100 - penalty));
}
