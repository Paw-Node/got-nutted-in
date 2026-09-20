export const BASE_DOMAIN = "got.nutted.in";

export const PUBLIC_URL = process.env.PUBLIC_URL ?? "http://127.0.0.1:3000";

/** Hostname portion of PUBLIC_URL, used to recognize the apex vs. subdomains. */
export const PUBLIC_HOSTNAME = new URL(PUBLIC_URL).hostname;

export const COOKIE_SECRET =
  process.env.COOKIE_SECRET ?? "dev-only-insecure-cookie-secret-change-me";

export const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN ?? "";
export const CLOUDFLARE_ZONE_ID = process.env.CLOUDFLARE_ZONE_ID ?? "";
