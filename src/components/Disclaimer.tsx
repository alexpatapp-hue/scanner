import {
  DISCLAIMER_HEADING,
  DISCLAIMER_PARAGRAPHS,
} from "@/lib/disclaimer";

/**
 * The liability-critical disclaimer. Rendered as a proper landmark region with
 * a heading so it is announced to screen-reader users, not buried as a footnote.
 */
export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      aria-labelledby="disclaimer-heading"
      className="rounded-md border-l-4 border-amber-600 bg-amber-50 p-4 text-amber-900"
    >
      <h2
        id="disclaimer-heading"
        className={compact ? "text-sm font-bold" : "text-base font-bold"}
      >
        {DISCLAIMER_HEADING}
      </h2>
      <div className="mt-2 space-y-2 text-sm">
        {(compact
          ? DISCLAIMER_PARAGRAPHS.slice(0, 1)
          : DISCLAIMER_PARAGRAPHS
        ).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </aside>
  );
}
