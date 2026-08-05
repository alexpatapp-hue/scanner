import type { Browser } from "puppeteer-core";

/**
 * Cross-environment Chromium launcher.
 *
 * On Vercel / AWS Lambda the only Chromium that works within the serverless
 * constraints is @sparticuz/chromium driven by puppeteer-core — this is the
 * single most likely thing to break in deployment (flagged in PROJECT.md), so
 * it is isolated here.
 *
 * Locally we point puppeteer-core at a Chrome/Chromium already on the machine.
 * Set CHROME_PATH to override detection.
 */

const SERVERLESS =
  !!process.env.VERCEL ||
  !!process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.SERVERLESS === "1";

// Common local Chromium/Chrome locations, tried in order when CHROME_PATH is
// not set.
const LOCAL_CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  "/opt/pw-browsers/chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean) as string[];

async function firstExisting(paths: string[]): Promise<string | null> {
  const { access } = await import("node:fs/promises");
  for (const p of paths) {
    try {
      await access(p);
      return p;
    } catch {
      // keep looking
    }
  }
  return null;
}

export async function launchBrowser(): Promise<Browser> {
  const puppeteer = (await import("puppeteer-core")).default;

  if (SERVERLESS) {
    const chromium = (await import("@sparticuz/chromium")).default;
    return puppeteer.launch({
      args: [...chromium.args, "--disable-dev-shm-usage"],
      executablePath: await chromium.executablePath(),
      headless: true,
      defaultViewport: { width: 1280, height: 800 },
    });
  }

  const executablePath = await firstExisting(LOCAL_CANDIDATES);
  if (!executablePath) {
    throw new Error(
      "No local Chrome/Chromium found. Set CHROME_PATH to your browser binary.",
    );
  }

  return puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    defaultViewport: { width: 1280, height: 800 },
  });
}
