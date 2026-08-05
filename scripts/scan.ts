/**
 * Build-order step 1: a plain Node script that loads a URL, injects axe-core,
 * and dumps the enriched report JSON to stdout. Useful for testing the engine
 * in isolation against a known-good and a known-bad site.
 *
 *   npm run scan -- https://example.com
 *   npm run scan -- https://example.com --raw   # raw axe output instead
 */
import { assertUrlIsScannable } from "../src/lib/ssrf";
import { runAxeScan } from "../src/lib/axe-scan";
import { buildReport } from "../src/lib/report";

async function main() {
  const args = process.argv.slice(2);
  const raw = args.includes("--raw");
  const url = args.find((a) => !a.startsWith("--"));

  if (!url) {
    console.error("Usage: npm run scan -- <url> [--raw]");
    process.exit(1);
  }

  const validated = await assertUrlIsScannable(url);
  const results = await runAxeScan(validated.toString());

  if (raw) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  const report = buildReport(results);
  console.log(JSON.stringify(report, null, 2));
  console.error(
    `\nScanned ${report.url}\n` +
      `  ${report.violations.length} distinct rule(s) failed, ${report.totalIssues} total issue(s)\n` +
      `  critical=${report.severityBreakdown.critical} ` +
      `serious=${report.severityBreakdown.serious} ` +
      `moderate=${report.severityBreakdown.moderate} ` +
      `minor=${report.severityBreakdown.minor}\n` +
      `  ${report.incompleteCount} item(s) need manual review\n`,
  );
}

main().catch((err) => {
  console.error("Scan failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
