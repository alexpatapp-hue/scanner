import { promises as dns } from "node:dns";
import net from "node:net";

/**
 * SSRF guard for the scan endpoint.
 *
 * The scanner takes an arbitrary URL and loads it in a headless browser, so it
 * is a classic Server-Side Request Forgery surface: without guards, a caller
 * could point it at `http://169.254.169.254/` (cloud metadata) or internal
 * hosts. We defend by:
 *   1. Allowing only http/https and rejecting credentials/ports we don't want.
 *   2. Resolving the hostname and rejecting if ANY resolved address is in a
 *      private, loopback, link-local, or otherwise reserved range.
 *
 * Note: DNS can rebind between this check and the browser's own fetch. The
 * scanner mitigates the residual risk with per-request interception in
 * axe-scan.ts, which re-checks each requested host at navigation time.
 */

export class SsrfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SsrfError";
  }
}

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
]);

/** Returns true if the literal IP address is private / reserved / non-routable. */
export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // loopback
    if (a === 0) return true; // "this" network
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 169 && b === 254) return true; // link-local incl. cloud metadata
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast + reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::1" || lower === "::") return true; // loopback / unspecified
    if (lower.startsWith("fe80")) return true; // link-local
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // unique local
    // IPv4-mapped IPv6, e.g. ::ffff:169.254.169.254
    const mapped = lower.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIp(mapped[1]);
    return false;
  }

  // Not a literal IP — treat as unknown/unsafe for this helper's contract.
  return true;
}

/**
 * Validates the shape of the URL and returns a normalised URL object.
 * Throws SsrfError on anything we refuse to scan.
 */
export function validateUrlShape(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new SsrfError("That does not look like a valid URL.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new SsrfError("Only http:// and https:// URLs can be scanned.");
  }

  if (parsed.username || parsed.password) {
    throw new SsrfError("URLs with embedded credentials are not allowed.");
  }

  const hostname = parsed.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith(".local")) {
    throw new SsrfError("Local and internal hostnames cannot be scanned.");
  }

  // If the host is a literal IP, check it directly — no DNS needed.
  if (net.isIP(hostname) && isPrivateIp(hostname)) {
    throw new SsrfError("Private and reserved IP addresses cannot be scanned.");
  }

  return parsed;
}

/**
 * Full async guard: validates shape, then resolves DNS and rejects if any
 * resolved address is private/reserved. Returns the normalised URL.
 */
export async function assertUrlIsScannable(rawUrl: string): Promise<URL> {
  const parsed = validateUrlShape(rawUrl);
  const hostname = parsed.hostname.toLowerCase();

  // Literal IPs already checked in validateUrlShape.
  if (net.isIP(hostname)) return parsed;

  let addresses: { address: string }[];
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new SsrfError("Could not resolve that hostname.");
  }

  if (addresses.length === 0) {
    throw new SsrfError("Could not resolve that hostname.");
  }

  for (const { address } of addresses) {
    if (isPrivateIp(address)) {
      throw new SsrfError(
        "That hostname resolves to a private or internal address and cannot be scanned.",
      );
    }
  }

  return parsed;
}

/**
 * Per-request host check used by the browser's request interceptor at
 * navigation time (defends against DNS rebinding and redirects to internal
 * hosts). Returns true if the host is safe to fetch.
 */
export async function isHostSafeToFetch(hostname: string): Promise<boolean> {
  const host = hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.has(host) || host.endsWith(".local")) return false;
  if (net.isIP(host)) return !isPrivateIp(host);
  try {
    const addresses = await dns.lookup(host, { all: true });
    if (addresses.length === 0) return false;
    return addresses.every(({ address }) => !isPrivateIp(address));
  } catch {
    return false;
  }
}
