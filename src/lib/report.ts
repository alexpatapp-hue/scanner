import type { RawAxeResults } from "./axe-scan";
import { getRuleMeta } from "./rules";
import {
  SEVERITY_ORDER,
  computeIndicativeScore,
  deriveSeverityFromTags,
} from "./severity";
import type {
  EnrichedViolation,
  LegalSeverity,
  ScanReport,
  SeverityBreakdown,
  ViolationNode,
} from "./types";

/** Cap failing-element examples per rule so reports stay readable. */
const MAX_NODES_PER_RULE = 8;
const MAX_HTML_LEN = 400;

function normaliseTarget(target: (string | string[])[]): string[] {
  return target.map((t) => (Array.isArray(t) ? t.join(" ") : t));
}

function truncate(html: string): string {
  const trimmed = html.trim();
  return trimmed.length > MAX_HTML_LEN
    ? `${trimmed.slice(0, MAX_HTML_LEN)}…`
    : trimmed;
}

/**
 * Transforms raw axe output into our enriched, legally-ranked report.
 *
 * The two jobs here are the product's value: (1) attach the plain-English /
 * legal-severity metadata from the mapping layer, and (2) re-sort by legal
 * exposure rather than axe's own impact ordering.
 */
export function buildReport(raw: RawAxeResults): ScanReport {
  const enriched: EnrichedViolation[] = raw.violations.map((v) => {
    const meta = getRuleMeta(v.id) ?? null;
    const legalSeverity: LegalSeverity = meta
      ? meta.legalSeverity
      : deriveSeverityFromTags(v.tags, v.impact);

    const nodes: ViolationNode[] = v.nodes
      .slice(0, MAX_NODES_PER_RULE)
      .map((n) => ({
        target: normaliseTarget(n.target),
        html: truncate(n.html),
        failureSummary: n.failureSummary ?? "",
      }));

    return {
      id: v.id,
      help: v.help,
      helpUrl: v.helpUrl,
      axeImpact: v.impact,
      count: v.nodes.length,
      nodes,
      meta,
      legalSeverity,
      wcagTags: v.tags.filter((t) => t.startsWith("wcag")),
    };
  });

  // Rank: legal severity first, then by number of affected elements.
  enriched.sort((a, b) => {
    const bySeverity =
      SEVERITY_ORDER[a.legalSeverity] - SEVERITY_ORDER[b.legalSeverity];
    if (bySeverity !== 0) return bySeverity;
    return b.count - a.count;
  });

  const severityBreakdown: SeverityBreakdown = {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
  };
  for (const v of enriched) {
    severityBreakdown[v.legalSeverity] += 1;
  }

  const totalIssues = enriched.reduce((sum, v) => sum + v.count, 0);
  const indicativeScore = computeIndicativeScore(
    enriched.map((v) => v.legalSeverity),
  );

  return {
    url: raw.url,
    scannedAt: new Date().toISOString(),
    standard: "WCAG 2.1 Level AA",
    engine: `${raw.testEngine?.name ?? "axe-core"} ${raw.testEngine?.version ?? ""}`.trim(),
    violations: enriched,
    passCount: raw.passes.length,
    incompleteCount: raw.incomplete.length,
    totalIssues,
    severityBreakdown,
    indicativeScore,
  };
}
