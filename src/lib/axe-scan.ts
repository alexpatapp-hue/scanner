import axeCore from "axe-core";
import type { Browser, HTTPRequest } from "puppeteer-core";
import { launchBrowser } from "./browser";
import { isHostSafeToFetch } from "./ssrf";

/** Hard ceiling on a single scan, including navigation + axe run. */
const SCAN_TIMEOUT_MS = 30_000;
const NAV_TIMEOUT_MS = 20_000;

/** The shape of the axe result data we care about (subset of axe.AxeResults). */
export interface RawAxeResults {
  url: string;
  testEngine: { name: string; version: string };
  violations: RawViolation[];
  passes: { id: string }[];
  incomplete: { id: string }[];
}

export interface RawViolation {
  id: string;
  impact: string | null;
  help: string;
  helpUrl: string;
  tags: string[];
  nodes: {
    target: (string | string[])[];
    html: string;
    failureSummary?: string;
  }[];
}

/** Thrown when the target page itself cannot be scanned (not a server bug). */
export class ScanError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScanError";
  }
}

/**
 * Loads `url` in headless Chromium, injects axe-core, and runs a WCAG 2.1 A/AA
 * audit. The caller is responsible for having already SSRF-validated the URL;
 * this function additionally installs a per-request guard so redirects or
 * sub-resource requests to internal hosts are aborted mid-navigation.
 */
export async function runAxeScan(url: string): Promise<RawAxeResults> {
  let browser: Browser | null = null;

  const overallTimeout = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new ScanError("The scan timed out. The page took too long to load.")),
      SCAN_TIMEOUT_MS,
    ),
  );

  const work = (async (): Promise<RawAxeResults> => {
    browser = await launchBrowser();
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(NAV_TIMEOUT_MS);

    // Defence-in-depth against DNS rebinding / redirect-to-internal SSRF:
    // vet every request's host before letting the browser make it.
    await page.setRequestInterception(true);
    page.on("request", async (request: HTTPRequest) => {
      try {
        const reqUrl = new URL(request.url());
        if (reqUrl.protocol !== "http:" && reqUrl.protocol !== "https:") {
          await request.abort();
          return;
        }
        const safe = await isHostSafeToFetch(reqUrl.hostname);
        if (!safe) {
          await request.abort();
          return;
        }
        await request.continue();
      } catch {
        // If anything goes wrong evaluating safety, fail closed.
        try {
          await request.abort();
        } catch {
          /* request may already be handled */
        }
      }
    });

    const response = await page.goto(url, { waitUntil: "networkidle2" });
    if (response && response.status() >= 400) {
      throw new ScanError(
        `The page returned an HTTP ${response.status()} error and could not be scanned.`,
      );
    }

    // Inject axe-core into the page context, then run it.
    await page.evaluate(axeCore.source);
    const results = (await page.evaluate(async () => {
      // @ts-expect-error axe is injected into the page global above.
      return await window.axe.run(document, {
        runOnly: {
          type: "tag",
          // WCAG 2.1 Level A and AA — the standard the EAA / EN 301 549
          // reference. (See README on the 2.1 vs 2.2 question.)
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
        resultTypes: ["violations", "passes", "incomplete"],
      });
    })) as RawAxeResults;

    return results;
  })();

  try {
    return await Promise.race([work, overallTimeout]);
  } finally {
    if (browser) {
      await (browser as Browser).close().catch(() => {
        /* best effort */
      });
    }
  }
}
