import Cloudflare from "cloudflare";
import {
  BASE_DOMAIN,
  CLOUDFLARE_API_TOKEN,
  CLOUDFLARE_ZONE_ID,
} from "./config";

function client(): Cloudflare {
  if (!CLOUDFLARE_API_TOKEN || !CLOUDFLARE_ZONE_ID) {
    throw new Error("Cloudflare credentials are not configured.");
  }
  return new Cloudflare({ apiToken: CLOUDFLARE_API_TOKEN });
}

async function recordsExist(name: string): Promise<boolean> {
  const cf = client();
  const page = await cf.dns.records.list({
    zone_id: CLOUDFLARE_ZONE_ID,
    name: { exact: name },
    per_page: 5,
  });
  return page.result.length > 0;
}

export async function isHandleAvailable(handle: string): Promise<boolean> {
  return !(await recordsExist(`_atproto.${handle}.${BASE_DOMAIN}`));
}

/**
 * Resolve a claimed handle to its owning DID via the `_atproto` TXT record.
 * Returns null if the handle is unclaimed.
 */
export async function lookupDidForHandle(
  handle: string,
): Promise<string | null> {
  const cf = client();
  const page = await cf.dns.records.list({
    zone_id: CLOUDFLARE_ZONE_ID,
    type: "TXT",
    name: { exact: `_atproto.${handle}.${BASE_DOMAIN}` },
    per_page: 5,
  });
  for (const record of page.result) {
    const content = record.content?.replace(/^"|"$/g, "") ?? "";
    const match = content.match(/^did=(.+)$/);
    if (match) return match[1];
  }
  return null;
}

/** Find an existing subdomain already registered to this DID, if any. */
export async function findHandleForDid(did: string): Promise<string | null> {
  const cf = client();
  const page = await cf.dns.records.list({
    zone_id: CLOUDFLARE_ZONE_ID,
    type: "TXT",
    content: { contains: `did=${did}` },
    per_page: 5,
  });
  for (const record of page.result) {
    const match = record.name?.match(
      new RegExp(`^_atproto\\.([a-z0-9-]+)\\.${BASE_DOMAIN.replace(/\./g, "\\.")}$`),
    );
    if (match) return match[1];
  }
  return null;
}

/**
 * Release a handle's DNS records, but only if the `_atproto` TXT record's
 * DID matches the requesting DID. Returns false if ownership doesn't match.
 */
export async function releaseHandle(
  handle: string,
  did: string,
): Promise<boolean> {
  const cf = client();
  const txtName = `_atproto.${handle}.${BASE_DOMAIN}`;
  const txtPage = await cf.dns.records.list({
    zone_id: CLOUDFLARE_ZONE_ID,
    type: "TXT",
    name: { exact: txtName },
    per_page: 5,
  });

  // Ownership check: the TXT record must carry this exact DID.
  const owned = txtPage.result.filter((r) => {
    const content = r.content?.replace(/^"|"$/g, "") ?? "";
    return content === `did=${did}`;
  });
  if (owned.length === 0 || owned.length !== txtPage.result.length) {
    return false;
  }

  for (const record of owned) {
    if (record.id) {
      await cf.dns.records.delete(record.id, { zone_id: CLOUDFLARE_ZONE_ID });
    }
  }
  return true;
}

export async function registerHandle(
  handle: string,
  did: string,
): Promise<void> {
  const cf = client();
  await cf.dns.records.create({
    zone_id: CLOUDFLARE_ZONE_ID,
    type: "TXT",
    name: `_atproto.${handle}.${BASE_DOMAIN}`,
    content: `"did=${did}"`,
    ttl: 300,
    comment: `got.nutted.in handle registration for ${did}`,
  });
}
