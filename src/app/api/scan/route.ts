import { NextResponse } from "next/server";
import { assertUrlIsScannable, SsrfError } from "@/lib/ssrf";
import { runAxeScan, ScanError } from "@/lib/axe-scan";
import { buildReport } from "@/lib/report";
import { checkRateLimit, clientIdentifier } from "@/lib/ratelimit";

// Puppeteer needs the Node.js runtime (not Edge) and a generous execution
// window for headless-browser launch + navigation + axe run.
export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identifier = clientIdentifier(request.headers);
  const rate = checkRateLimit(identifier);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many scans. Please wait ${rate.retryAfterSeconds}s and try again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const url = (body as { url?: unknown })?.url;
  if (typeof url !== "string" || url.trim() === "") {
    return NextResponse.json(
      { error: "Please provide a URL to scan." },
      { status: 400 },
    );
  }

  // SSRF guard — validate shape and resolve DNS before touching a browser.
  let validated;
  try {
    validated = await assertUrlIsScannable(url);
  } catch (err) {
    if (err instanceof SsrfError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Could not validate that URL." },
      { status: 400 },
    );
  }

  try {
    const raw = await runAxeScan(validated.toString());
    const report = buildReport(raw);
    return NextResponse.json({ report });
  } catch (err) {
    if (err instanceof ScanError) {
      // A problem with the target page, not our server.
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    console.error("Scan failed:", err);
    return NextResponse.json(
      { error: "The scan could not be completed. Please try again." },
      { status: 500 },
    );
  }
}
