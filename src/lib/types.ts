/**
 * Shared domain types for the scanner and report layers.
 */

/**
 * Legal-exposure severity. This is *our* ranking, deliberately distinct from
 * axe-core's own `impact` field. axe ranks by user impact in the abstract; we
 * re-rank by how likely a given failure is to matter in an EAA enforcement or
 * complaint context (e.g. a form with no labels blocks a transaction outright,
 * which is a far bigger legal problem than a decorative-image lint).
 */
export type LegalSeverity = "critical" | "serious" | "moderate" | "minor";

export type WcagLevel = "A" | "AA";

/** Metadata we attach to each axe rule id — the translation layer. */
export interface RuleMeta {
  /** WCAG success criterion number, e.g. "1.4.3". */
  wcagCriterion: string;
  /** Human name of the criterion, e.g. "Contrast (Minimum)". */
  wcagName: string;
  /** Conformance level the criterion belongs to. */
  wcagLevel: WcagLevel;
  /** Our legal-exposure ranking. */
  legalSeverity: LegalSeverity;
  /** Plain-English description of what is wrong, aimed at a non-technical reader. */
  plainEnglish: string;
  /** Concrete remediation guidance. */
  howToFix: string;
  /** Who is affected and how, in one sentence. */
  userImpact: string;
}

/** A single element instance that failed a rule. */
export interface ViolationNode {
  /** CSS selector target(s) pointing at the failing element. */
  target: string[];
  /** Trimmed outer HTML of the failing element. */
  html: string;
  /** axe's own failure summary for this node. */
  failureSummary: string;
}

/** A rule violation, enriched with our mapping metadata. */
export interface EnrichedViolation {
  /** axe rule id, e.g. "color-contrast". */
  id: string;
  /** axe's human-readable help text. */
  help: string;
  /** Link to axe's documentation for the rule. */
  helpUrl: string;
  /** axe's own impact rating (may be null). */
  axeImpact: string | null;
  /** How many elements failed this rule. */
  count: number;
  /** The failing elements (capped for report readability). */
  nodes: ViolationNode[];
  /** Our translation-layer metadata. Present when the rule is in our map. */
  meta: RuleMeta | null;
  /** Effective legal severity used for ranking (from meta, or derived). */
  legalSeverity: LegalSeverity;
  /**
   * WCAG success criterion tags reported by axe (e.g. "wcag143"). Used as a
   * fallback when the rule is not in our hand-authored map.
   */
  wcagTags: string[];
}

export interface SeverityBreakdown {
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
}

/** The full report object returned by the API and rendered in the UI / PDF. */
export interface ScanReport {
  /** The URL that was actually scanned (post-normalisation). */
  url: string;
  /** ISO timestamp of the scan. */
  scannedAt: string;
  /** WCAG version + level the scan was evaluated against. */
  standard: string;
  /** axe-core version used. */
  engine: string;
  /** Violations, ranked most legally severe first. */
  violations: EnrichedViolation[];
  /** Count of distinct rules that passed. */
  passCount: number;
  /** Count of rules axe could not decide automatically (needs manual review). */
  incompleteCount: number;
  /** Total number of failing element instances across all violations. */
  totalIssues: number;
  /** Distinct failing rules, grouped by our legal severity. */
  severityBreakdown: SeverityBreakdown;
  /** A 0–100 indicative score. NOT a compliance guarantee — see disclaimer. */
  indicativeScore: number;
}
