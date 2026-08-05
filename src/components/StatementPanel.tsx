"use client";

import { useState } from "react";
import type { ScanReport } from "@/lib/types";

/**
 * Generates and displays the draft accessibility statement, with optional
 * org-name / contact-email personalisation, and lets the user copy or
 * download it.
 */
export function StatementPanel({ report }: { report: ScanReport }) {
  const [org, setOrg] = useState("");
  const [email, setEmail] = useState("");
  const [statement, setStatement] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setLoading(true);
    setCopied(false);
    try {
      const res = await fetch("/api/statement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report,
          organisationName: org,
          contactEmail: email,
        }),
      });
      const data = await res.json();
      setStatement(data.statement ?? null);
    } finally {
      setLoading(false);
    }
  }

  function download() {
    if (!statement) return;
    const blob = new Blob([statement], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "accessibility-statement-draft.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copy() {
    if (!statement) return;
    await navigator.clipboard.writeText(statement);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section
      aria-labelledby="statement-heading"
      className="rounded-lg border border-zinc-200 bg-white p-5"
    >
      <h2 id="statement-heading" className="text-xl font-bold">
        Accessibility statement draft
      </h2>
      <p className="mt-1 text-sm text-zinc-600">
        Generate a first-draft accessibility statement based on this scan. It is
        a starting template — you must complete the bracketed placeholders and
        confirm the conformance claim with a manual audit before publishing.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="org-name"
            className="block text-sm font-medium text-zinc-700"
          >
            Organisation name (optional)
          </label>
          <input
            id="org-name"
            type="text"
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-sm"
            placeholder="Acme Ltd"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-medium text-zinc-700"
          >
            Feedback contact email (optional)
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-sm"
            placeholder="accessibility@acme.example"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="rounded bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {loading ? "Generating…" : statement ? "Regenerate" : "Generate draft"}
        </button>
        {statement && (
          <>
            <button
              type="button"
              onClick={copy}
              className="rounded border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
            <button
              type="button"
              onClick={download}
              className="rounded border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Download .md
            </button>
          </>
        )}
      </div>

      {statement && (
        <>
          <label htmlFor="statement-output" className="sr-only">
            Generated accessibility statement draft
          </label>
          <textarea
            id="statement-output"
            readOnly
            value={statement}
            rows={18}
            className="mt-4 w-full rounded border border-zinc-300 bg-zinc-50 p-3 font-mono text-xs"
          />
        </>
      )}
    </section>
  );
}
