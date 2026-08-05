import type { ScanReport } from "./types";

/**
 * Generates a first-draft accessibility statement based on the scan results.
 *
 * EN 301 549 / the Web Accessibility Directive model (which the EAA builds on)
 * expects in-scope organisations to publish an accessibility statement that
 * declares conformance status, lists known limitations, and gives feedback
 * contact details. This produces a *template draft* the site owner must review
 * and complete — placeholders in [SQUARE BRACKETS] must be filled in, and the
 * conformance claim must be confirmed by a manual audit before publishing.
 */

export interface StatementInputs {
  organisationName?: string;
  contactEmail?: string;
}

export function generateAccessibilityStatement(
  report: ScanReport,
  inputs: StatementInputs = {},
): string {
  const org = inputs.organisationName?.trim() || "[ORGANISATION NAME]";
  const contact = inputs.contactEmail?.trim() || "[CONTACT EMAIL]";
  const date = new Date(report.scannedAt).toLocaleDateString("en-IE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hasCritical = report.severityBreakdown.critical > 0;
  const hasAnyIssues = report.violations.length > 0;

  // Conformance wording is deliberately conservative — we never let the
  // template assert full conformance off the back of an automated scan.
  const conformanceStatus = hasAnyIssues
    ? "partially conformant"
    : "cannot yet be confirmed as conformant";

  const conformanceExplanation = hasAnyIssues
    ? `${org} is committed to making its website accessible in line with the European Accessibility Act and WCAG 2.1 Level AA. This website is ${conformanceStatus} with WCAG 2.1 Level AA. "Partially conformant" means that some parts of the content do not fully conform to the accessibility standard.`
    : `${org} is committed to making its website accessible in line with the European Accessibility Act and WCAG 2.1 Level AA. An automated pre-audit found no automatically detectable issues; however, conformance ${conformanceStatus} until a manual audit has been completed. Automated testing alone cannot confirm conformance.`;

  const knownIssues = hasAnyIssues
    ? report.violations
        .slice(0, 12)
        .map((v) => {
          const criterion = v.meta
            ? `WCAG ${v.meta.wcagCriterion} ${v.meta.wcagName}`
            : v.wcagTags[0]?.toUpperCase() ?? v.id;
          const what = v.meta?.plainEnglish ?? v.help;
          return `- ${what} (relates to ${criterion}; ${v.count} instance${v.count === 1 ? "" : "s"} found).`;
        })
        .join("\n")
    : "- No automatically detectable issues were found. Note that this does not rule out issues that only a manual audit can detect.";

  return `# Accessibility Statement

${conformanceExplanation}

## Compliance status

This statement applies to ${report.url}.

This website is ${conformanceStatus} with the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA. The status below is based on an automated pre-audit carried out on ${date} using axe-core, supplemented by [the manual audit you must still complete].

> IMPORTANT — DRAFT: This statement is a starting template generated from an automated scan. Automated testing detects only about 30–40% of accessibility issues. Before publishing, you must complete a manual audit, confirm the conformance claim, and fill in every item in [SQUARE BRACKETS]. Publishing an inaccurate accessibility statement can itself create legal exposure.

## Non-accessible content

The content listed below is known to be non-accessible for the following reasons. This list is based on automated testing only and is not exhaustive:

${knownIssues}

${hasCritical ? "\nSome of the issues above prevent people using assistive technology from completing key tasks and should be prioritised.\n" : ""}
## Preparation of this statement

This statement was prepared on ${date}.

It is based on an automated evaluation of the website carried out with axe-core (${report.engine}), assessed against WCAG 2.1 Level AA. [Add details of the manual evaluation you carried out, who carried it out, and when.]

## Feedback and contact information

We welcome your feedback on the accessibility of this website. If you encounter any accessibility barriers, please contact us:

- Email: ${contact}
- [Add phone number and/or postal address]

We aim to respond to accessibility feedback within [NUMBER] working days.

## Enforcement procedure

If you contact us with a complaint and are not satisfied with our response, you may escalate the matter to the relevant national enforcement body responsible for the European Accessibility Act in your Member State. In Ireland, this relates to obligations under S.I. 636/2023. [Confirm and add the correct enforcement body and contact details for your jurisdiction.]

---

*This template was generated automatically as a drafting aid and does not constitute legal advice. Confirm its accuracy and completeness — including the conformance claim — before publishing.*
`;
}
