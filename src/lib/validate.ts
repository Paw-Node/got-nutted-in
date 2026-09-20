import { BASE_DOMAIN } from "./config";

const RESERVED = new Set([
  "www",
  "api",
  "app",
  "mail",
  "smtp",
  "imap",
  "pop",
  "ftp",
  "ns",
  "ns1",
  "ns2",
  "dns",
  "mx",
  "admin",
  "administrator",
  "root",
  "staff",
  "support",
  "help",
  "abuse",
  "security",
  "postmaster",
  "webmaster",
  "hostmaster",
  "noreply",
  "no-reply",
  "info",
  "contact",
  "blog",
  "docs",
  "status",
  "dev",
  "staging",
  "test",
  "demo",
  "cdn",
  "static",
  "assets",
  "img",
  "images",
  "media",
  "atproto",
  "bsky",
  "bluesky",
  "did",
  "plc",
  "oauth",
  "auth",
  "login",
  "logout",
  "register",
  "signup",
  "sso",
]);

const HANDLE_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export type ValidationResult =
  | { ok: true; handle: string }
  | { ok: false; error: string };

export function validateHandle(input: string): ValidationResult {
  const handle = input.trim().toLowerCase();

  if (handle.length === 0) {
    return { ok: false, error: "Enter a handle." };
  }
  if (handle.length > 63) {
    return { ok: false, error: "Handle must be 63 characters or fewer." };
  }
  if (!HANDLE_RE.test(handle)) {
    return {
      ok: false,
      error:
        "Handles may only contain lowercase letters, numbers, and hyphens, and may not start or end with a hyphen.",
    };
  }
  if (handle.startsWith("xn--")) {
    return { ok: false, error: "Punycode handles are not allowed." };
  }
  if (RESERVED.has(handle)) {
    return { ok: false, error: "That handle is reserved." };
  }
  // Full DNS name must fit within 253 chars including `_atproto.` prefix.
  const fqdn = `_atproto.${handle}.${BASE_DOMAIN}`;
  if (fqdn.length > 253) {
    return { ok: false, error: "Handle is too long." };
  }
  return { ok: true, handle };
}
