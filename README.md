# EAA Accessibility Compliance Report Generator

A self-serve web app that scans a website against **WCAG 2.1 Level AA** and
produces a plain-English, European-Accessibility-Act-oriented pre-audit report.

The scanning engine is the open-source [`axe-core`](https://github.com/dequelabs/axe-core).
**We are not competing on scanning.** The product is the translation layer on
top of axe: what each finding means legally, how bad it is, how to fix it, a
client-ready PDF, and a draft accessibility statement.

> **This is an automated pre-audit, not a compliance certification.** Automated
> testing catches only ~30–40% of WCAG issues. See the in-app disclaimer — it
> is deliberately unavoidable, because overclaiming on a legal-compliance tool
> creates real liability.

## Features (v1)

- URL input → scan → results page (single public URL per run)
- axe-core scan via Puppeteer (headless Chrome)
- Violations mapped to WCAG 2.1 AA success criteria
- **Severity ranked by legal exposure**, not just axe's own impact scores
- Plain-English explanation + suggested fix per violation
- PDF report export (`@react-pdf/renderer`)
- Generated accessibility-statement template based on scan results

Explicitly **out of scope for v1**: accounts/auth, payments, saved scan
history, multi-page crawling, browser extension.

## Tech stack

- **Next.js** (App Router) — one deployable; API routes handle the scan
- **puppeteer-core** + **axe-core** for scanning
- **@sparticuz/chromium** for headless Chrome on serverless
- **Tailwind CSS** for styling
- **@react-pdf/renderer** for the PDF report

## Getting started (local)

```bash
npm install
```

Puppeteer here uses `puppeteer-core`, which does **not** download a browser.
Point it at a local Chrome/Chromium:

```bash
export CHROME_PATH="/usr/bin/google-chrome"   # or your Chromium path
npm run dev
```

Open http://localhost:3000.

### Try the engine in isolation (build-order step 1)

```bash
# enriched report JSON:
npm run scan -- https://example.com
# raw axe output:
npm run scan -- https://example.com --raw
```

Test it against a known-good and a known-bad page to sanity-check the engine.

## Architecture

```
src/
  app/
    page.tsx              Landing page + scan UI
    layout.tsx            Root layout, skip link, lang="en"
    api/scan/route.ts     POST { url } -> ranked report JSON (rate-limited, SSRF-guarded)
    api/pdf/route.ts      POST { report } -> application/pdf
    api/statement/route.ts POST { report, org?, email? } -> statement markdown
  lib/
    rules.ts              THE MOAT — axe rule id -> { wcagCriterion, legalSeverity, plainEnglish, howToFix }
    severity.ts           Legal-exposure ranking + indicative score
    report.ts             Raw axe output -> enriched, ranked report
    axe-scan.ts           Puppeteer launch, axe injection, per-request SSRF guard, timeout
    browser.ts            Cross-env Chromium launcher (local vs serverless)
    ssrf.ts               URL validation + private/reserved IP blocking
    ratelimit.ts          In-memory per-IP sliding window
    accessibility-statement.ts  Draft statement generator
    disclaimer.ts         Single source of the liability-critical copy
  components/             React UI (client + server components)
  pdf/ReportDocument.tsx  @react-pdf/renderer document
```

The two files that carry the product's value are `lib/rules.ts` (the
translation layer) and `lib/report.ts` (the re-ranking). Spend time there.

## Security constraints (all implemented)

- **SSRF.** `lib/ssrf.ts` rejects non-http(s) URLs, embedded credentials,
  `localhost`/`.local`, and any hostname that resolves to a private, loopback,
  link-local (incl. cloud-metadata `169.254.169.254`), CGNAT, or reserved
  range. `axe-scan.ts` additionally intercepts **every** browser request at
  navigation time and aborts any to an unsafe host — defence against DNS
  rebinding and redirect-to-internal.
- **Rate limiting.** `lib/ratelimit.ts` allows 5 scans/min per IP. It is
  in-memory, so on serverless it is per-instance and resets on cold start — a
  speed bump, not a hard quota. **For production, back this with a shared store
  (e.g. Upstash/Redis).**
- **Hard timeout.** Each scan is capped at 30s overall (20s navigation).

## Deployment (Vercel)

Puppeteer on serverless is the most likely thing to break. `browser.ts`
detects a serverless environment (`VERCEL`, `AWS_LAMBDA_FUNCTION_NAME`, or
`SERVERLESS=1`) and launches `@sparticuz/chromium`; otherwise it uses a local
Chrome via `CHROME_PATH`. The scan route sets `runtime = "nodejs"` and
`maxDuration = 60`.

If the pinned `@sparticuz/chromium` version and the deployed Node/Chromium
runtime drift apart you'll get a launch error — keep that dependency aligned
with your platform's supported version.

## Accessibility of the app itself

An inaccessible accessibility tool is indefensible, so the app is built to pass
its own scan: `lang` on `<html>`, a skip link, semantic landmarks and headings,
labelled form controls, a visible high-contrast focus indicator, an
`aria-live` region for scan status, focus moved to results on completion, and a
high-contrast palette. Run the app against itself as a regression check.

## Open questions from PROJECT.md — resolved for v1

**WCAG 2.1 vs 2.2 in the harmonised standard.** v1 evaluates against **WCAG
2.1 AA**, which is what the EAA and the current harmonised EN 301 549 reference
(EN 301 549 v3.2.1 maps to WCAG 2.1). WCAG 2.2 adds nine success criteria and
is expected to feed a future EN 301 549 revision, but 2.1 AA is the correct
target for v1. The scan tags (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) and
the mapping in `rules.ts` are scoped to 2.1 accordingly. **Re-verify the
harmonised standard's referenced version before any compliance claim** — this
is the one thing most likely to move.

**axe-core licence for commercial use.** axe-core is **MPL 2.0**. MPL 2.0 is a
file-level copyleft: it permits commercial use and lets you combine axe-core
with proprietary code, provided modifications *to axe-core's own files* are
shared under MPL 2.0. This project consumes axe-core as an unmodified
dependency, so there is no copyleft obligation on our own source. (This is a
summary, not legal advice — confirm with counsel before shipping commercially.)

## Roadmap (post-v1)

Payments, accounts, saved history, and multi-page crawling are deferred by
design. The next highest-leverage work is expanding `rules.ts` coverage and
replacing the in-memory rate limiter with a shared store.
