/**
 * Central home for the legal-safety copy. PROJECT.md is emphatic that this
 * tool must never present itself as certifying compliance — overclaiming on a
 * legal-compliance product creates real liability. Keeping the wording in one
 * place means every surface (UI, PDF, accessibility statement) stays
 * consistent and nothing drifts into "certified compliant".
 */

export const DISCLAIMER_HEADING = "Important: what this report is and is not";

export const DISCLAIMER_PARAGRAPHS: string[] = [
  "This is an automated pre-audit. Automated testing reliably catches only about 30–40% of WCAG 2.1 AA issues — it cannot detect problems that require human judgement, such as whether alt text is meaningful, whether the reading order makes sense, or whether the site is usable end-to-end with a keyboard or screen reader.",
  "A clean result here does NOT mean the site is compliant with the European Accessibility Act, WCAG 2.1 AA, or EN 301 549. Conversely, some flagged items may be acceptable in context. A full manual audit by an accessibility specialist is required to assess conformance.",
  "This report does not constitute legal advice. For questions about your obligations under the European Accessibility Act (in Ireland, S.I. 636/2023) or any other law, consult a qualified professional.",
];

export const DISCLAIMER_SHORT =
  "Automated pre-audit only — catches roughly 30–40% of WCAG issues. Not a compliance certification and not legal advice. A manual audit is required to assess conformance.";

/** One-line label used near the score to stop it being read as a grade. */
export const SCORE_CAVEAT =
  "Indicative signal only — not a compliance score.";
