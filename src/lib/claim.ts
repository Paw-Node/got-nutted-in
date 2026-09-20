import {
  findHandleForDid,
  isHandleAvailable,
  registerHandle,
  releaseHandle,
} from "./cloudflare";
import { BASE_DOMAIN } from "./config";
import { validateHandle } from "./validate";

export type ClaimResult =
  | { ok: true; fqdn: string; replaced?: string }
  | { ok: false; error: string; status: number; existing?: string };

/**
 * Shared claim logic: validate, enforce one-per-DID, check races, register.
 * With `replace: true`, an existing registration owned by the same DID is
 * released first (ownership is verified against the TXT record's DID).
 */
export async function claimHandle(
  did: string,
  input: string,
  options: { replace?: boolean } = {},
): Promise<ClaimResult> {
  const validation = validateHandle(input);
  if (!validation.ok) {
    return { ok: false, error: validation.error, status: 400 };
  }
  const { handle } = validation;

  const existing = await findHandleForDid(did);
  let replaced: string | undefined;
  if (existing) {
    if (existing === handle) {
      // Idempotent: already registered to exactly this handle.
      return { ok: true, fqdn: `${handle}.${BASE_DOMAIN}` };
    }
    if (!options.replace) {
      return {
        ok: false,
        error: `Your account is already registered to ${existing}.${BASE_DOMAIN}.`,
        status: 409,
        existing: `${existing}.${BASE_DOMAIN}`,
      };
    }
    // Release only succeeds if the existing TXT record's DID matches `did`.
    if (!(await releaseHandle(existing, did))) {
      return {
        ok: false,
        error: "Could not release your existing handle: ownership mismatch.",
        status: 403,
      };
    }
    replaced = `${existing}.${BASE_DOMAIN}`;
  }

  if (!(await isHandleAvailable(handle))) {
    return { ok: false, error: "That handle was just taken.", status: 409 };
  }

  await registerHandle(handle, did);
  return { ok: true, fqdn: `${handle}.${BASE_DOMAIN}`, replaced };
}
