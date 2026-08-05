import { NextResponse } from "next/server";
import { generateAccessibilityStatement } from "@/lib/accessibility-statement";
import type { ScanReport } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Generates the draft accessibility-statement markdown from a report the
 * client posts back, optionally personalised with org name / contact email.
 */
export async function POST(request: Request) {
  let body: {
    report?: ScanReport;
    organisationName?: string;
    contactEmail?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  if (!body?.report || !Array.isArray(body.report.violations)) {
    return NextResponse.json({ error: "Missing report data." }, { status: 400 });
  }

  const statement = generateAccessibilityStatement(body.report, {
    organisationName: body.organisationName,
    contactEmail: body.contactEmail,
  });

  return NextResponse.json({ statement });
}
