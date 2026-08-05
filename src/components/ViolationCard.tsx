"use client";

import { useState } from "react";
import type { EnrichedViolation } from "@/lib/types";
import { SeverityBadge } from "./SeverityBadge";

export function ViolationCard({ violation }: { violation: EnrichedViolation }) {
  const [showElements, setShowElements] = useState(false);
  const { meta } = violation;

  const criterion = meta
    ? `WCAG ${meta.wcagCriterion} · ${meta.wcagName} (Level ${meta.wcagLevel})`
    : violation.wcagTags.join(", ").toUpperCase() || "WCAG (unmapped rule)";

  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-semibold text-zinc-900">{violation.help}</h3>
        <SeverityBadge severity={violation.legalSeverity} />
      </div>

      <p className="mt-1 text-sm font-medium text-brand">{criterion}</p>

      {meta ? (
        <div className="mt-3 space-y-3 text-sm text-zinc-700">
          <p>{meta.plainEnglish}</p>
          <p>
            <span className="font-semibold text-zinc-900">Who is affected: </span>
            {meta.userImpact}
          </p>
          <div className="rounded-md bg-emerald-50 p-3 text-emerald-900">
            <span className="font-semibold">How to fix: </span>
            {meta.howToFix}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-zinc-700">
          This rule is not yet in our plain-English library. See the{" "}
          <a
            href={violation.helpUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand underline"
          >
            technical reference
          </a>{" "}
          for remediation guidance.
        </p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
        <p className="text-sm text-zinc-500">
          {violation.count} element{violation.count === 1 ? "" : "s"} affected
          <span className="text-zinc-400"> · axe rule: {violation.id}</span>
        </p>
        <button
          type="button"
          onClick={() => setShowElements((s) => !s)}
          aria-expanded={showElements}
          className="rounded border border-zinc-300 px-3 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          {showElements ? "Hide" : "Show"} affected elements
        </button>
      </div>

      {showElements && (
        <ul className="mt-3 space-y-2">
          {violation.nodes.map((node, i) => (
            <li key={i} className="rounded bg-zinc-900 p-3 text-xs text-zinc-100">
              <code className="block whitespace-pre-wrap break-all">
                {node.html}
              </code>
              <p className="mt-1 break-all text-zinc-400">
                Selector: {node.target.join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
