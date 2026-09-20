import { PUBLIC_HOSTNAME } from "./config";

const LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/**
 * Given a request's Host header, return the single subdomain label if the
 * request is for `<label>.<apex>`, or `null` if it's the apex itself, a
 * multi-level subdomain, or an unrecognized host (raw IP, internal hostname,
 * etc. — those should be served normally, not redirected).
 */
export function extractSubdomain(host: string | null): string | null {
  if (!host) return null;
  const hostname = host.split(":")[0].toLowerCase();

  if (hostname === PUBLIC_HOSTNAME) return null;
  if (!hostname.endsWith(`.${PUBLIC_HOSTNAME}`)) return null;

  const label = hostname.slice(0, -(PUBLIC_HOSTNAME.length + 1));
  if (label.includes(".")) return null; // e.g. a.b.<apex> — not a claimable handle
  if (!LABEL_RE.test(label)) return null;

  return label;
}
