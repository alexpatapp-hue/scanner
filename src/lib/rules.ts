import type { RuleMeta } from "./types";

/**
 * THE TRANSLATION LAYER — the product's entire moat.
 *
 * Maps axe-core rule ids to what a violation *means legally*, how bad it is in
 * an EAA-enforcement context, and how to fix it in plain English.
 *
 * Coverage: the ~24 most commonly triggered rules across real-world sites
 * (roughly the long tail that accounts for the large majority of automated
 * findings). This is intentionally not exhaustive — axe ships 90+ rules, but
 * a handful dominate real scan output. Rules not listed here still surface in
 * the report; they just fall back to a WCAG-tag-derived severity.
 *
 * `legalSeverity` is our own axis, NOT a copy of axe's `impact`. It answers:
 * "if a user filed a complaint or an enforcement body audited this page, how
 * much does this specific failure expose the site owner?" Failures that block
 * a task outright (unlabelled forms, keyboard traps, missing text
 * alternatives on functional content) rank highest regardless of how axe
 * scores them.
 */
export const RULES: Record<string, RuleMeta> = {
  "color-contrast": {
    wcagCriterion: "1.4.3",
    wcagName: "Contrast (Minimum)",
    wcagLevel: "AA",
    legalSeverity: "serious",
    plainEnglish:
      "Text on the page does not stand out enough from its background. People with low vision, colour blindness, or anyone using a screen in bright sunlight may not be able to read it.",
    howToFix:
      "Increase the contrast between the text colour and its background so the ratio is at least 4.5:1 for normal text, or 3:1 for large text (18pt/24px, or 14pt/19px bold). Use a contrast checker to pick compliant colours; darkening the text or lightening the background is usually enough.",
    userImpact:
      "Users with low vision or colour-vision deficiencies cannot reliably read the affected text.",
  },
  "image-alt": {
    wcagCriterion: "1.1.1",
    wcagName: "Non-text Content",
    wcagLevel: "A",
    legalSeverity: "critical",
    plainEnglish:
      "An image has no text alternative. A screen reader has nothing to announce, so blind users are told nothing about what the image shows or does.",
    howToFix:
      'Add an `alt` attribute that conveys the image\'s meaning. For informative images, describe the content (`alt="Bar chart showing 2024 revenue up 12%"`). For purely decorative images, use an empty alt (`alt=""`) so assistive tech skips them.',
    userImpact:
      "Blind and low-vision users relying on screen readers lose all information carried by the image.",
  },
  "input-image-alt": {
    wcagCriterion: "1.1.1",
    wcagName: "Non-text Content",
    wcagLevel: "A",
    legalSeverity: "critical",
    plainEnglish:
      "An image used as a form button has no text alternative, so screen-reader users cannot tell what the button does.",
    howToFix:
      'Add a descriptive `alt` attribute to the `<input type="image">` describing the action, e.g. `alt="Search"`.',
    userImpact:
      "Screen-reader users cannot identify or safely activate the image button.",
  },
  "label": {
    wcagCriterion: "1.3.1",
    wcagName: "Info and Relationships",
    wcagLevel: "A",
    legalSeverity: "critical",
    plainEnglish:
      "A form field has no label, so a screen reader cannot tell the user what to type into it. This can block someone from completing a form entirely.",
    howToFix:
      'Associate a visible `<label>` with the field using `for` matching the input\'s `id`, or wrap the input in the label. Placeholder text is not a substitute for a real label.',
    userImpact:
      "Screen-reader users cannot determine what a form field is for, often making the form impossible to complete.",
  },
  "select-name": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "critical",
    plainEnglish:
      "A dropdown menu has no accessible name, so assistive technology cannot announce its purpose.",
    howToFix:
      "Give the `<select>` a programmatic name via an associated `<label>`, `aria-label`, or `aria-labelledby`.",
    userImpact:
      "Screen-reader users cannot tell what a dropdown selects, which can block form completion.",
  },
  "button-name": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "critical",
    plainEnglish:
      "A button has no text or accessible name. Screen-reader users hear only 'button' with no idea what it does.",
    howToFix:
      'Put visible text inside the button, or add an `aria-label` describing the action (e.g. `aria-label="Close dialog"`). Icon-only buttons always need this.',
    userImpact:
      "Screen-reader and voice-control users cannot identify or operate the button.",
  },
  "link-name": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "serious",
    plainEnglish:
      "A link has no readable text, so screen-reader users cannot tell where it goes. This is common with icon-only or image links.",
    howToFix:
      'Add text inside the link, an `aria-label`, or a descriptive `alt` on any image inside it. Avoid vague text like "click here"; describe the destination.',
    userImpact:
      "Screen-reader and voice-control users cannot identify the link's destination or activate it by name.",
  },
  "document-title": {
    wcagCriterion: "2.4.2",
    wcagName: "Page Titled",
    wcagLevel: "A",
    legalSeverity: "serious",
    plainEnglish:
      "The page has no title. The browser tab and screen-reader announcements have nothing to describe the page, making it hard to orient or find among open tabs.",
    howToFix:
      "Add a unique, descriptive `<title>` element in the page `<head>` that reflects the page's purpose.",
    userImpact:
      "All users — especially screen-reader users switching between pages/tabs — lose a key orientation cue.",
  },
  "html-has-lang": {
    wcagCriterion: "3.1.1",
    wcagName: "Language of Page",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "The page does not declare its language. Screen readers may use the wrong pronunciation rules, making content hard to understand.",
    howToFix:
      'Add a `lang` attribute to the `<html>` element, e.g. `<html lang="en">` (or the correct language code for the content).',
    userImpact:
      "Screen-reader users may hear content read with the wrong accent and pronunciation.",
  },
  "html-lang-valid": {
    wcagCriterion: "3.1.1",
    wcagName: "Language of Page",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "The page's declared language code is not valid, so assistive technology cannot apply the right pronunciation.",
    howToFix:
      'Use a valid BCP-47 language tag in the `lang` attribute, e.g. `lang="en"`, `lang="ga"`, or `lang="fr-FR"`.',
    userImpact:
      "Screen-reader pronunciation may be wrong because the language cannot be resolved.",
  },
  "valid-lang": {
    wcagCriterion: "3.1.2",
    wcagName: "Language of Parts",
    wcagLevel: "AA",
    legalSeverity: "minor",
    plainEnglish:
      "A section marked as being in a different language uses an invalid language code, so it will not be pronounced correctly.",
    howToFix:
      "Correct the `lang` attribute on the affected element to a valid BCP-47 language tag.",
    userImpact:
      "Foreign-language passages are read with the wrong pronunciation for screen-reader users.",
  },
  "aria-required-attr": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "serious",
    plainEnglish:
      "An interactive element uses an ARIA role but is missing attributes that role requires, so assistive technology may misreport its state.",
    howToFix:
      "Add the required ARIA attributes for the role in use (for example, a `role=checkbox` needs `aria-checked`). Check the ARIA specification for the role's required states and properties.",
    userImpact:
      "Screen-reader users may be given wrong or incomplete information about a control's state.",
  },
  "aria-roles": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "serious",
    plainEnglish:
      "An element uses an ARIA role that is invalid or misapplied, which can confuse assistive technology about what the element is.",
    howToFix:
      "Use a valid ARIA role from the specification, or remove the role and use the correct native HTML element instead (native elements are preferred).",
    userImpact:
      "Screen-reader users may be told an element is something it is not.",
  },
  "aria-valid-attr-value": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "serious",
    plainEnglish:
      "An ARIA attribute has an invalid value (for example, it points to an element id that does not exist), so assistive technology cannot use it.",
    howToFix:
      "Fix the attribute value — ensure `aria-labelledby`/`aria-describedby` reference real element ids, and that boolean/token values are valid for the attribute.",
    userImpact:
      "Screen-reader users lose the label, description, or relationship the attribute was meant to provide.",
  },
  "aria-hidden-focus": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "serious",
    plainEnglish:
      "An element hidden from screen readers (`aria-hidden=\"true\"`) still contains something keyboard users can focus, creating a confusing 'ghost' control.",
    howToFix:
      "Remove `aria-hidden` from containers that hold focusable elements, or make the focusable descendants non-focusable (`tabindex=\"-1\"` and disabled) while hidden.",
    userImpact:
      "Keyboard and screen-reader users can land on controls that are announced as not present, causing disorientation.",
  },
  "duplicate-id-aria": {
    wcagCriterion: "4.1.2",
    wcagName: "Name, Role, Value",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "An id used by an ARIA relationship appears more than once, so the wrong element may be referenced and labels/descriptions can break.",
    howToFix:
      "Ensure every id referenced by `aria-labelledby`/`aria-describedby`/`aria-controls` is unique within the page.",
    userImpact:
      "Screen-reader users may get the wrong label or description for a control.",
  },
  "heading-order": {
    wcagCriterion: "1.3.1",
    wcagName: "Info and Relationships",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "Headings skip levels (for example jumping from H1 to H3), which breaks the document outline screen-reader users rely on to navigate.",
    howToFix:
      "Use heading levels in a logical, non-skipping order that reflects the content hierarchy. Style with CSS rather than choosing a heading level for its size.",
    userImpact:
      "Screen-reader users who navigate by headings get a misleading page structure.",
  },
  "list": {
    wcagCriterion: "1.3.1",
    wcagName: "Info and Relationships",
    wcagLevel: "A",
    legalSeverity: "minor",
    plainEnglish:
      "A list is not marked up correctly (it contains elements other than list items), so screen readers may not announce it as a list or count its items properly.",
    howToFix:
      "Ensure `<ul>` and `<ol>` contain only `<li>` children (plus `<script>`/`<template>` where needed). Move other content out of the list.",
    userImpact:
      "Screen-reader users may not be told how many items a list has or that a list exists.",
  },
  "listitem": {
    wcagCriterion: "1.3.1",
    wcagName: "Info and Relationships",
    wcagLevel: "A",
    legalSeverity: "minor",
    plainEnglish:
      "A list item (`<li>`) is not inside a proper list container, so its list semantics are lost.",
    howToFix:
      "Wrap `<li>` elements in a parent `<ul>` or `<ol>` (or `<menu>`).",
    userImpact:
      "Screen-reader users lose the list relationship for the affected items.",
  },
  "th-has-data-cells": {
    wcagCriterion: "1.3.1",
    wcagName: "Info and Relationships",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "A data table has header cells that are not linked to any data, so screen readers cannot tell users which header describes which value.",
    howToFix:
      "Ensure each `<th>` has associated data cells and that the table structure is correct; use `scope` (`col`/`row`) or `headers`/`id` to associate headers with data.",
    userImpact:
      "Screen-reader users cannot reliably map table values to their column/row headers.",
  },
  "td-headers-attr": {
    wcagCriterion: "1.3.1",
    wcagName: "Info and Relationships",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "A table cell's `headers` attribute points to ids that are not valid header cells in the same table, breaking the header/data association.",
    howToFix:
      "Make sure each id listed in a cell's `headers` attribute belongs to a `<th>` in the same table.",
    userImpact:
      "Screen-reader users get wrong or missing header context for table data.",
  },
  "frame-title": {
    wcagCriterion: "2.4.1",
    wcagName: "Bypass Blocks",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "An embedded frame (iframe) has no title, so screen-reader users cannot tell what the embedded content is before entering it.",
    howToFix:
      'Add a descriptive `title` attribute to each `<iframe>`, e.g. `title="YouTube video: product demo"`.',
    userImpact:
      "Screen-reader users cannot identify the purpose of embedded frames.",
  },
  "bypass": {
    wcagCriterion: "2.4.1",
    wcagName: "Bypass Blocks",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "The page offers no way to skip repeated navigation and jump straight to the main content, forcing keyboard users to tab through every menu item on every page.",
    howToFix:
      'Add a "Skip to main content" link as the first focusable element, and/or use proper landmark elements (`<main>`, `<nav>`, headings) so users can jump past repeated blocks.',
    userImpact:
      "Keyboard and screen-reader users must wade through repeated navigation on every page load.",
  },
  "link-in-text-block": {
    wcagCriterion: "1.4.1",
    wcagName: "Use of Color",
    wcagLevel: "A",
    legalSeverity: "moderate",
    plainEnglish:
      "Links inside a block of text are distinguished only by colour, so users who cannot perceive that colour difference cannot tell what is a link.",
    howToFix:
      "Add a non-colour cue to in-text links, such as an underline, or ensure the link/text contrast difference meets the 3:1 requirement plus a distinguishing style on hover/focus.",
    userImpact:
      "Users with colour-vision deficiencies cannot identify links within text.",
  },
  "meta-viewport": {
    wcagCriterion: "1.4.4",
    wcagName: "Resize Text",
    wcagLevel: "AA",
    legalSeverity: "serious",
    plainEnglish:
      "The page disables zooming (via `user-scalable=no` or a locked maximum scale), so users who need to enlarge text on mobile cannot.",
    howToFix:
      'Remove `user-scalable=no` and any `maximum-scale` below 5 from the viewport meta tag. Allow the page to be zoomed to at least 200%.',
    userImpact:
      "Low-vision users on mobile devices cannot enlarge the page to read it.",
  },
};

/** Convenience lookup that returns undefined for unmapped rules. */
export function getRuleMeta(ruleId: string): RuleMeta | undefined {
  return RULES[ruleId];
}
