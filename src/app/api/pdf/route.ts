import { renderReportPdf } from "@/pdf/renderReport";
import type { ScanReport } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Renders a report (posted back as JSON from the client) to a PDF. We render
 * server-side with renderToBuffer so the heavy @react-pdf/renderer code never
 * ships to the browser.
 */
export async function POST(request: Request) {
  let report: ScanReport;
  try {
    const body = (await request.json()) as { report?: ScanReport };
    if (!body?.report || !Array.isArray(body.report.violations)) {
      return new Response(JSON.stringify({ error: "Missing report data." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    report = body.report;
  } catch {
    return new Response(JSON.stringify({ error: "Expected a JSON body." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const buffer = await renderReportPdf(report);

    const hostname = safeHostname(report.url);
    const filename = `accessibility-pre-audit-${hostname}.pdf`;

    // Convert Node Buffer to a Uint8Array for the Web Response body.
    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return new Response(JSON.stringify({ error: "Could not generate the PDF." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/[^a-z0-9.-]/gi, "_");
  } catch {
    return "report";
  }
}
