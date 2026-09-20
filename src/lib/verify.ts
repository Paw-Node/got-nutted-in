import { Agent } from "@atproto/api";
import { getOAuthClient } from "./oauth";

/**
 * Proof-of-auth: require a live server-side OAuth session with the user's
 * PDS before allowing registration. A session cookie alone is not enough —
 * the DID must map to a stored OAuth session (created only by a successful
 * Bluesky authorization) and the PDS must answer for that session's tokens.
 */
export async function verifyBlueskySession(did: string): Promise<boolean> {
  try {
    // Throws if no OAuth session exists for this DID (e.g. forged cookie,
    // revoked grant, or server restart). Refreshes tokens if needed.
    const oauthSession = await getOAuthClient().restore(did, "auto");
    if (oauthSession.did !== did) return false;

    // Force a round-trip: ask the PDS to confirm the session's identity.
    const agent = new Agent(oauthSession);
    const res = await agent.com.atproto.server.getSession();
    return res.data.did === did;
  } catch {
    return false;
  }
}

/** Confirm the DID actually resolves in the public DID infrastructure. */
export async function didResolves(did: string): Promise<boolean> {
  try {
    if (did.startsWith("did:plc:")) {
      const res = await fetch(`https://plc.directory/${encodeURIComponent(did)}`, {
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      });
      return res.ok;
    }
    if (did.startsWith("did:web:")) {
      const host = did.slice("did:web:".length).split(":")[0];
      const res = await fetch(`https://${host}/.well-known/did.json`, {
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      });
      return res.ok;
    }
    return false;
  } catch {
    return false;
  }
}
